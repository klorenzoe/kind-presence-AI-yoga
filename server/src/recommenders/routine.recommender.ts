import { PrismaClient } from '@prisma/client'
import { getBedrockService } from '../services/bedrock.services'

export interface RoutineSuggestion {
  routineId: string
  similarity: number
}

export interface SuggestRoutinesParams {
  /** The user's natural language query */
  query: string
  /** Maximum number of suggestions (default: 10, max: 10) */
  limit?: number
  /** Minimum similarity threshold 0-1 (default: 0.85 = 85%) */
  threshold?: number
  /** Optional: filter by owner */
  ownerId?: string
  /** Optional: filter by level */
  level?: string
  /** Optional: filter by tags (any match) */
  tagsAny?: string[]
}

/**
 * RoutineRecommender
 *
 * A semantic search service that recommends routines based on embedding similarity.
 * Uses AWS Bedrock for embeddings and pgvector for similarity search.
 *
 * Features:
 * - Semantic understanding of user queries
 * - 85% confidence threshold (only recommends if highly confident)
 * - Pre-filtering by database fields before vector search
 * - Returns max 10 recommendations or empty array
 */
export class RoutineRecommender {
  private readonly prisma: PrismaClient
  private readonly bedrock = getBedrockService()

  // Default similarity threshold (70% = 0.7)
  // Cosine distance: 0 = identical, 2 = opposite
  // Similarity = 1 - (distance / 2)
  // For 70% similarity, max distance = 0.6
  private readonly DEFAULT_THRESHOLD = 0.7
  private readonly MAX_SUGGESTIONS = 10

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  /**
   * Suggest routines based on a natural language query.
   *
   * @param params - Search parameters
   * @returns Array of routine IDs with similarity scores, or empty array if no match >= threshold
   *
   * @example
   * ```ts
   * const recommender = new RoutineRecommender(prisma)
   * const suggestions = await recommender.suggest({
   *   query: "I have back pain but want a quick yoga routine",
   *   threshold: 0.8
   * })
   * // Returns: [{ routineId: "uuid", similarity: 0.85 }] or []
   * ```
   */
  async suggest(params: SuggestRoutinesParams): Promise<RoutineSuggestion[]> {
    const {
      query,
      limit = this.MAX_SUGGESTIONS,
      threshold = this.DEFAULT_THRESHOLD,
      ownerId,
      level,
      tagsAny
    } = params

    // Validate and normalize
    const trimmedQuery = query.trim().toLowerCase()
    if (!trimmedQuery) {
      return []
    }

    // Validate that the query is about yoga routines
    const isYogaRelated = await this.bedrock.isYogaRelatedQuery(
      trimmedQuery,
      'routines'
    )
    if (!isYogaRelated) {
      console.log(
        `[RoutineRecommender] Query rejected as off-topic: "${trimmedQuery}"`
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
      const conditions: string[] = ['embedding IS NOT NULL']
      const queryParams: any[] = [embeddingStr, maxDistance, effectiveLimit]
      let paramIndex = 4

      if (ownerId) {
        conditions.push(`owner_id = $${paramIndex}`)
        queryParams.push(ownerId)
        paramIndex++
      }

      if (level) {
        conditions.push(`level = $${paramIndex}`)
        queryParams.push(level)
        paramIndex++
      }

      if (tagsAny && tagsAny.length > 0) {
        conditions.push(`tags && $${paramIndex}::text[]`)
        queryParams.push(tagsAny)
        paramIndex++
      }

      const whereClause = conditions.join(' AND ')

      // Query using pgvector cosine distance operator (<=>)
      // Lower distance = more similar
      const results = await this.prisma.$queryRawUnsafe<
        Array<{ routine_id: string; distance: number }>
      >(
        `
        SELECT 
          routine_id,
          embedding <=> $1::vector AS distance
        FROM yoga.routines
        WHERE ${whereClause}
          AND embedding <=> $1::vector < $2
        ORDER BY distance ASC
        LIMIT $3
        `,
        ...queryParams
      )

      // Convert distance to similarity and return
      return results.map(r => ({
        routineId: r.routine_id,
        similarity: 1 - r.distance / 2
      }))
    } catch (error) {
      console.error('[RoutineRecommender] Error suggesting routines:', error)
      return []
    }
  }

  /**
   * Check if a routine has an embedding.
   */
  async hasEmbedding(routineId: string): Promise<boolean> {
    const result = await this.prisma.$queryRawUnsafe<Array<{ has: boolean }>>(
      `SELECT embedding IS NOT NULL AS has FROM yoga.routines WHERE routine_id = $1`,
      routineId
    )
    return result[0]?.has ?? false
  }

  /**
   * Count routines without embeddings.
   */
  async countMissingEmbeddings(): Promise<number> {
    const result = await this.prisma.$queryRawUnsafe<Array<{ count: bigint }>>(
      `SELECT COUNT(*)::bigint AS count FROM yoga.routines WHERE embedding IS NULL`
    )
    return Number(result[0]?.count ?? 0)
  }

  /**
   * Get routine IDs that are missing embeddings.
   */
  async getRoutinesMissingEmbeddings(limit = 100): Promise<string[]> {
    const results = await this.prisma.$queryRawUnsafe<
      Array<{ routine_id: string }>
    >(
      `SELECT routine_id FROM yoga.routines WHERE embedding IS NULL LIMIT $1`,
      limit
    )
    return results.map(r => r.routine_id)
  }
}
