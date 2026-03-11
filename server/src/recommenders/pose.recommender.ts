import { PrismaClient } from '@prisma/client'
import { getBedrockService } from '../services/bedrock.services'

export interface PoseSuggestion {
  poseId: string
  similarity: number
}

export interface SuggestPosesResult {
  suggestions: PoseSuggestion[]
  /** True if the query was rejected as off-topic */
  offTopic: boolean
}

export interface SuggestPosesParams {
  /** The user's natural language query (e.g., "poses to improve flexibility") */
  query: string
  /** Maximum number of suggestions (default: 10, max: 20) */
  limit?: number
  /** Minimum similarity threshold 0-1 (default: 0.80 = 80%) */
  threshold?: number
  /** Optional: filter by difficulty ID */
  difficultyId?: string
  /** Optional: filter by category IDs (any match) */
  categoriesAny?: string[]
  /** Optional: exclude poses with these contraindication IDs */
  excludeContraindications?: string[]
  /** Optional: filter by chakra IDs (any match) */
  chakrasAny?: string[]
  /** Optional: filter for backbend poses */
  isBackbend?: boolean
  /** Optional: filter for inversion poses */
  isInversion?: boolean
  /** Optional: filter for twist poses */
  isTwist?: boolean
}

/**
 * PoseRecommender
 *
 * A semantic search service that recommends yoga poses based on embedding similarity.
 * Uses AWS Bedrock for embeddings and pgvector for similarity search.
 *
 * Features:
 * - Semantic understanding of user queries like "poses for flexibility" or "backbend poses"
 * - 80% confidence threshold (configurable)
 * - Pre-filtering by database fields before vector search
 * - Returns max 20 recommendations or empty array
 *
 * @example
 * ```ts
 * const recommender = new PoseRecommender(prisma)
 *
 * // Semantic search
 * const poses = await recommender.suggest({
 *   query: "poses to improve my back flexibility"
 * })
 *
 * // With filters
 * const beginnerPoses = await recommender.suggest({
 *   query: "relaxing poses for stress relief",
 *   difficultyId: "beginner",
 *   excludeContraindications: ["back-injury"]
 * })
 * ```
 */
export class PoseRecommender {
  private readonly prisma: PrismaClient
  private readonly bedrock = getBedrockService()

  // Default similarity threshold (80% = 0.8)
  // Lower than routines since pose descriptions are typically shorter
  private readonly DEFAULT_THRESHOLD = 0.8
  private readonly MAX_SUGGESTIONS = 20

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  /**
   * Suggest poses based on a natural language query.
   *
   * @param params - Search parameters
   * @returns Array of pose IDs with similarity scores, or empty array if no match >= threshold
   *
   * @example
   * ```ts
   * const recommender = new PoseRecommender(prisma)
   * const suggestions = await recommender.suggest({
   *   query: "poses for improving my backbend",
   *   threshold: 0.75
   * })
   * // Returns: [{ poseId: "uuid", similarity: 0.85 }] or []
   * ```
   */
  async suggest(params: SuggestPosesParams): Promise<PoseSuggestion[]> {
    const {
      query,
      limit = 10,
      threshold = this.DEFAULT_THRESHOLD,
      difficultyId,
      categoriesAny,
      excludeContraindications,
      chakrasAny,
      isBackbend,
      isInversion,
      isTwist
    } = params

    // Validate and normalize
    const trimmedQuery = query.trim().toLowerCase()
    if (!trimmedQuery) {
      return []
    }

    // Validate that the query is about yoga poses
    const isYogaRelated = await this.bedrock.isYogaRelatedQuery(
      trimmedQuery,
      'poses'
    )
    if (!isYogaRelated) {
      console.log(
        `[PoseRecommender] Query rejected as off-topic: "${trimmedQuery}"`
      )
      return []
    }

    // Ensure limit doesn't exceed max
    const effectiveLimit = Math.min(limit, this.MAX_SUGGESTIONS)

    // Convert threshold to max cosine distance
    // Cosine distance range: 0 (identical) to 2 (opposite)
    // similarity = 1 - (distance / 2)
    // distance = 2 * (1 - similarity)
    const maxDistance = 2 * (1 - threshold)

    try {
      // Generate embedding for user query
      const queryEmbedding = await this.bedrock.generateEmbedding(trimmedQuery)
      const embeddingStr = `[${queryEmbedding.join(',')}]`

      // Build dynamic WHERE clause for pre-filtering
      const conditions: string[] = [
        'embedding IS NOT NULL',
        "status = 'active'"
      ]
      const queryParams: any[] = [embeddingStr, maxDistance, effectiveLimit]
      let paramIndex = 4

      // Difficulty filter
      if (difficultyId) {
        conditions.push(`difficulty_id = $${paramIndex}`)
        queryParams.push(difficultyId)
        paramIndex++
      }

      // Boolean filters
      if (isBackbend !== undefined) {
        conditions.push(`is_backbend = $${paramIndex}`)
        queryParams.push(isBackbend)
        paramIndex++
      }

      if (isInversion !== undefined) {
        conditions.push(`is_inversion = $${paramIndex}`)
        queryParams.push(isInversion)
        paramIndex++
      }

      if (isTwist !== undefined) {
        conditions.push(`is_twist = $${paramIndex}`)
        queryParams.push(isTwist)
        paramIndex++
      }

      // Category filter (any match via subquery)
      if (categoriesAny && categoriesAny.length > 0) {
        conditions.push(`
          EXISTS (
            SELECT 1 FROM yoga.pose_categories pc 
            WHERE pc.pose_id = p.id 
            AND pc.category_id = ANY($${paramIndex}::text[])
          )
        `)
        queryParams.push(categoriesAny)
        paramIndex++
      }

      // Chakra filter (any match via subquery)
      if (chakrasAny && chakrasAny.length > 0) {
        conditions.push(`
          EXISTS (
            SELECT 1 FROM yoga.pose_chakras pch 
            WHERE pch.pose_id = p.id 
            AND pch.chakra_id = ANY($${paramIndex}::text[])
          )
        `)
        queryParams.push(chakrasAny)
        paramIndex++
      }

      // Contraindication exclusion filter
      if (excludeContraindications && excludeContraindications.length > 0) {
        conditions.push(`
          NOT EXISTS (
            SELECT 1 FROM yoga.pose_contraindications pci 
            WHERE pci.pose_id = p.id 
            AND pci.contraindication_id = ANY($${paramIndex}::text[])
          )
        `)
        queryParams.push(excludeContraindications)
        paramIndex++
      }

      const whereClause = conditions.join(' AND ')

      // Query using pgvector cosine distance operator (<=>)
      // Lower distance = more similar
      const results = await this.prisma.$queryRawUnsafe<
        Array<{ id: string; distance: number }>
      >(
        `
        SELECT 
          p.id,
          p.embedding <=> $1::vector AS distance
        FROM yoga.poses p
        WHERE ${whereClause}
          AND p.embedding <=> $1::vector < $2
        ORDER BY distance ASC
        LIMIT $3
        `,
        ...queryParams
      )

      // Convert distance to similarity and return
      return results.map(r => ({
        poseId: r.id,
        similarity: 1 - r.distance / 2
      }))
    } catch (error) {
      console.error('[PoseRecommender] Error suggesting poses:', error)
      return []
    }
  }

  /**
   * Find similar poses to a given pose.
   *
   * @param poseId - The reference pose ID
   * @param limit - Max number of similar poses (default: 5)
   * @param threshold - Minimum similarity (default: 0.85)
   * @returns Array of similar pose IDs with similarity scores
   */
  async findSimilar(
    poseId: string,
    limit = 5,
    threshold = 0.85
  ): Promise<PoseSuggestion[]> {
    const maxDistance = 2 * (1 - threshold)
    const effectiveLimit = Math.min(limit, this.MAX_SUGGESTIONS)

    try {
      const results = await this.prisma.$queryRawUnsafe<
        Array<{ id: string; distance: number }>
      >(
        `
        SELECT 
          p2.id,
          p1.embedding <=> p2.embedding AS distance
        FROM yoga.poses p1
        CROSS JOIN yoga.poses p2
        WHERE p1.id = $1::uuid
          AND p2.id != $1::uuid
          AND p1.embedding IS NOT NULL
          AND p2.embedding IS NOT NULL
          AND p2.status = 'active'
          AND p1.embedding <=> p2.embedding < $2
        ORDER BY distance ASC
        LIMIT $3
        `,
        poseId,
        maxDistance,
        effectiveLimit
      )

      return results.map(r => ({
        poseId: r.id,
        similarity: 1 - r.distance / 2
      }))
    } catch (error) {
      console.error('[PoseRecommender] Error finding similar poses:', error)
      return []
    }
  }

  /**
   * Check if a pose has an embedding.
   */
  async hasEmbedding(poseId: string): Promise<boolean> {
    const result = await this.prisma.$queryRawUnsafe<Array<{ has: boolean }>>(
      `SELECT embedding IS NOT NULL AS has FROM yoga.poses WHERE id = $1::uuid`,
      poseId
    )
    return result[0]?.has ?? false
  }

  /**
   * Count poses without embeddings.
   */
  async countMissingEmbeddings(): Promise<number> {
    const result = await this.prisma.$queryRawUnsafe<Array<{ count: bigint }>>(
      `SELECT COUNT(*)::bigint AS count FROM yoga.poses WHERE embedding IS NULL AND status = 'active'`
    )
    return Number(result[0]?.count ?? 0)
  }

  /**
   * Get pose IDs that are missing embeddings.
   */
  async getPosesMissingEmbeddings(limit = 100): Promise<string[]> {
    const results = await this.prisma.$queryRawUnsafe<Array<{ id: string }>>(
      `SELECT id FROM yoga.poses WHERE embedding IS NULL AND status = 'active' LIMIT $1`,
      limit
    )
    return results.map(r => r.id)
  }
}
