import type { Prisma } from '@prisma/client'
import { PrismaDataSource } from '../dataSource'
import { RoutineFilter, RoutinePoseInput } from '../../types'
import {
  getBedrockService,
  type PoseEmbeddingInfo
} from '../../../services/bedrock.services'
import type { YogaRoutineDB } from '../../mappers/routines.mappers'

export class YogaRoutineDataSource extends PrismaDataSource {
  private readonly includeRoutine = {
    poses: {
      include: {
        pose: {
          include: {
            difficulty: true,
            images: { orderBy: { idx: 'asc' as const } },
            categories: { include: { category: true } },
            props: { include: { prop: true } },
            contraindications: { include: { contraindication: true } },
            chakras: { include: { chakra: true } }
          }
        }
      }
    }
  } satisfies Prisma.RoutineInclude

  async getById(id: string) {
    const key = `routine:${id}`
    return this.cacheWrap(key, 60, async () => {
      return await this.prisma.routine.findUnique({
        where: { id },
        include: this.includeRoutine
      })
    })
  }

  async search(params: {
    filter?: RoutineFilter & {
      ownerId?: string
      status?: string
      isPublic?: boolean
    }
    page?: number
    limit?: number
    text?: string
  }) {
    const page = Math.max(params.page ?? 1, 1)
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 100)

    // If name filter is provided, use complete word matching search
    if (params.filter?.name && params.filter.name.trim().length > 0) {
      return await this.searchByNameWords({
        name: params.filter.name,
        ownerId: params.filter.ownerId,
        page,
        limit
      })
    }

    if (params.text && params.text.length > 0) {
      return await this.searchWithFTS(params.filter!, page, limit)
    } else {
      return await this.searchWithoutFTS(params.filter, page, limit)
    }
  }

  async create(params: {
    name: string
    ownerId: string
    description: string | null
    cardColor: string | null
    tags: string[]
    level: string | null
    emojis: string | null
    embedding?: number[]
    poses: RoutinePoseInput[]
  }) {
    const created = await this.prisma.routine.create({
      data: {
        ownerId: params.ownerId,
        name: params.name,
        description: params.description,
        cardColor: params.cardColor,
        tags: params.tags,
        level: params.level,
        emojis: params.emojis,
        isPublic: true
      } as any
    })

    if (params.poses?.length) {
      await this.prisma.routinePosePivot.createMany({
        data: params.poses.map((p, i) => ({
          routineId: created.id,
          poseId: p.poseId,
          position: p.position ?? i + 1,
          timeSeconds: p.timeSeconds ?? null,
          notes: p.notes ?? null
        }))
      })
    }

    const routine = await this.prisma.routine.findUnique({
      where: { id: created.id },
      include: this.includeRoutine
    })

    // Auto-generate embedding for the new routine
    if (routine) {
      await this.generateAndSaveEmbedding(routine)
    }

    return routine
  }

  async edit(params: {
    id: string
    name: string
    description?: string | null
    cardColor?: string | null
    tags?: string[] | null
    level?: string | null
    emojis?: string | null
    embedding?: number[] | null
    poses: RoutinePoseInput[]
  }) {
    const updated = await this.prisma.routine.update({
      where: { id: params.id },
      data: {
        name: params.name,
        description: params.description ?? null,
        cardColor: params.cardColor ?? null,
        tags: params.tags ?? [],
        level: params.level ?? null,
        emojis: params.emojis ?? null
      }
    })

    await this.prisma.routinePosePivot.deleteMany({
      where: { routineId: params.id }
    })

    if (params.poses?.length) {
      await this.prisma.routinePosePivot.createMany({
        data: params.poses.map((p, i) => ({
          routineId: params.id,
          poseId: p.poseId,
          position: p.position ?? i + 1,
          timeSeconds: p.timeSeconds ?? null,
          notes: p.notes ?? null
        }))
      })
    }

    const routine = await this.prisma.routine.findUnique({
      where: { id: updated.id },
      include: this.includeRoutine
    })

    // Auto-generate new embedding after edit
    if (routine) {
      await this.generateAndSaveEmbedding(routine)
    }

    return routine
  }

  /**
   * Generate and save embedding for a routine.
   * Uses all routine data including poses for rich semantic matching.
   */
  private async generateAndSaveEmbedding(routine: YogaRoutineDB) {
    try {
      const bedrock = getBedrockService()

      // Build pose info for embedding
      const poseInfo: PoseEmbeddingInfo[] = routine.poses.map(rp => ({
        englishName: rp.pose.englishName,
        sanskritName: rp.pose.sanskritName,
        description: rp.pose.description,
        benefits: rp.pose.benefits,
        difficulty: rp.pose.difficulty?.displayName ?? null,
        categories: rp.pose.categories.map(c => c.category.displayName),
        chakras: rp.pose.chakras.map(c => c.chakra.displayName),
        props: rp.pose.props.map(p => p.prop.displayName),
        contraindications: rp.pose.contraindications.map(
          c => c.contraindication.displayName
        )
      }))

      // Generate embedding
      const embedding = await bedrock.generateRoutineEmbedding({
        name: routine.name,
        description: routine.description,
        tags: routine.tags,
        level: routine.level,
        poses: poseInfo
      })

      // Save embedding to database
      const embeddingStr = `[${embedding.join(',')}]`
      await this.prisma.$executeRawUnsafe(
        `UPDATE yoga.routines SET embedding = $1::vector WHERE routine_id = $2`,
        embeddingStr,
        routine.id
      )

      console.log(
        `[RoutineDataSource] Embedding generated for routine ${routine.id}`
      )
    } catch (error) {
      // Log error but don't fail the operation
      console.error(
        `[RoutineDataSource] Failed to generate embedding for routine ${routine.id}:`,
        error
      )
    }
  }

  private async searchWithoutFTS(
    filter:
      | (RoutineFilter & {
          ownerId?: string
          status?: string
          isPublic?: boolean
        })
      | undefined,
    page: number,
    limit: number
  ) {
    const where = this.buildWhere(filter)
    const skip = (page - 1) * limit

    const [items, total] = await this.prisma.$transaction([
      this.prisma.routine.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
        include: this.includeRoutine
      }),
      this.prisma.routine.count({ where })
    ])

    const totalPages = Math.max(1, Math.ceil(total / limit))
    return {
      items,
      page,
      pageSize: limit,
      total,
      totalPages,
      hasPrev: page > 1,
      hasNext: page < totalPages,
      prevPage: page > 1 ? page - 1 : null,
      nextPage: page < totalPages ? page + 1 : null
    }
  }

  private async searchWithFTS(
    filter: RoutineFilter & {
      ownerId?: string
      status?: string
      isPublic?: boolean
    },
    page: number,
    limit: number
  ) {
    const text = filter.text!.trim()
    const offset = (page - 1) * limit

    const pageRows = await this.prisma.$queryRawUnsafe<
      { routine_id: string }[]
    >(
      `
      SELECT routine_id
      FROM yoga.routines
      WHERE ts @@ plainto_tsquery('simple', $1)
      ORDER BY ts_rank(ts, plainto_tsquery('simple', $1)) DESC, routine_id ASC
      OFFSET $2 LIMIT $3
      `,
      text,
      offset,
      limit
    )

    const totalRows = await this.prisma.$queryRawUnsafe<{ count: bigint }[]>(
      `
      SELECT COUNT(*)::bigint AS count
      FROM yoga.routines
      WHERE ts @@ plainto_tsquery('simple', $1)
      `,
      text
    )
    const total = Number(totalRows?.[0]?.count ?? 0)

    if (pageRows.length === 0) {
      const totalPages = Math.max(1, Math.ceil(total / limit))
      return {
        items: [],
        page,
        pageSize: limit,
        total,
        totalPages,
        hasPrev: page > 1,
        hasNext: page < totalPages,
        prevPage: page > 1 ? page - 1 : null,
        nextPage: page < totalPages ? page + 1 : null
      }
    }

    const pageIds = pageRows.map(r => r.routine_id)

    const whereExtra = this.buildWhere({ ...filter, text: undefined })
    const itemsRaw = await this.prisma.routine.findMany({
      where: { id: { in: pageIds }, ...whereExtra },
      include: this.includeRoutine
    })

    const byId = new Map(itemsRaw.map(i => [i.id, i]))
    const items = pageIds
      .map(id => byId.get(id))
      .filter(Boolean) as typeof itemsRaw

    const totalPages = Math.max(1, Math.ceil(total / limit))
    return {
      items,
      page,
      pageSize: limit,
      total,
      totalPages,
      hasPrev: page > 1,
      hasNext: page < totalPages,
      prevPage: page > 1 ? page - 1 : null,
      nextPage: page < totalPages ? page + 1 : null
    }
  }

  private buildWhere(
    filter?: RoutineFilter & {
      ownerId?: string
      status?: string
      isPublic?: boolean
    }
  ): Prisma.RoutineWhereInput {
    if (!filter) return {}
    const where: Prisma.RoutineWhereInput = {}

    if (filter.ownerId) where.ownerId = filter.ownerId
    if (filter.level) where.level = filter.level
    if (filter.status) (where as any).status = filter.status
    if (filter.isPublic !== undefined) (where as any).isPublic = filter.isPublic

    // Complete word matching for routine name
    // Uses word boundary regex: \y matches word boundaries in PostgreSQL
    if (filter.name) {
      const searchTerm = filter.name.trim()
      if (searchTerm) {
        where.name = {
          mode: 'insensitive',
          contains: searchTerm
        }
      }
    }

    if (filter.tagsAny?.length) {
      where.tags = { hasSome: filter.tagsAny }
    }

    if (filter.tagsAll?.length) {
      where.tags = { ...(where.tags as any), hasEvery: filter.tagsAll }
    }

    return where
  }

  /**
   * Search routines by name with complete word matching.
   * This uses raw SQL for proper word boundary matching.
   * Supports prefix matching on the last word (typeahead style).
   */
  async searchByNameWords(params: {
    name: string
    ownerId?: string
    page?: number
    limit?: number
  }) {
    const page = Math.max(params.page ?? 1, 1)
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 100)
    const offset = (page - 1) * limit
    const searchTerm = params.name.trim()

    if (!searchTerm) {
      return this.searchWithoutFTS({ ownerId: params.ownerId }, page, limit)
    }

    // Build word pattern for complete word matching with prefix on last word
    // Split into words and escape each
    const words = searchTerm.split(/\s+/).filter(w => w.length > 0)
    // eslint-disable-next-line prefer-string-replace-all -- using global regex flag
    const escapeRegex = (s: string) =>
      s.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)

    // For each word except the last: require complete word match (\m...\M)
    // For the last word: require word start match only (\m...) - prefix/typeahead style
    const patterns = words.map((word, i) => {
      const escaped = escapeRegex(word)
      if (i === words.length - 1) {
        // Last word: prefix match (word start only)
        return String.raw`\m` + escaped
      }
      // Other words: complete word match
      return String.raw`\m` + escaped + String.raw`\M`
    })

    // Join patterns with .* to allow words in sequence with anything between
    const wordPattern = patterns.join('.*')

    // Build query dynamically based on whether ownerId is provided
    const hasOwner = params.ownerId !== undefined
    const pageRows = await this.prisma.$queryRawUnsafe<
      { routine_id: string }[]
    >(
      hasOwner
        ? `
          SELECT routine_id
          FROM yoga.routines
          WHERE owner_id = $1
            AND name ~* $2
          ORDER BY updated_at DESC, routine_id ASC
          OFFSET $3 LIMIT $4
          `
        : `
          SELECT routine_id
          FROM yoga.routines
          WHERE name ~* $1
          ORDER BY updated_at DESC, routine_id ASC
          OFFSET $2 LIMIT $3
          `,
      ...(hasOwner
        ? [params.ownerId, wordPattern, offset, limit]
        : [wordPattern, offset, limit])
    )

    const totalRows = await this.prisma.$queryRawUnsafe<{ count: bigint }[]>(
      hasOwner
        ? `
          SELECT COUNT(*)::bigint AS count
          FROM yoga.routines
          WHERE owner_id = $1
            AND name ~* $2
          `
        : `
          SELECT COUNT(*)::bigint AS count
          FROM yoga.routines
          WHERE name ~* $1
          `,
      ...(hasOwner ? [params.ownerId, wordPattern] : [wordPattern])
    )
    const total = Number(totalRows?.[0]?.count ?? 0)

    if (pageRows.length === 0) {
      const totalPages = Math.max(1, Math.ceil(total / limit))
      return {
        items: [],
        page,
        pageSize: limit,
        total,
        totalPages,
        hasPrev: page > 1,
        hasNext: page < totalPages,
        prevPage: page > 1 ? page - 1 : null,
        nextPage: page < totalPages ? page + 1 : null
      }
    }

    const pageIds = pageRows.map(r => r.routine_id)
    const itemsRaw = await this.prisma.routine.findMany({
      where: { id: { in: pageIds } },
      include: this.includeRoutine
    })

    const byId = new Map(itemsRaw.map(i => [i.id, i]))
    const items = pageIds
      .map(id => byId.get(id))
      .filter(Boolean) as typeof itemsRaw

    const totalPages = Math.max(1, Math.ceil(total / limit))
    return {
      items,
      page,
      pageSize: limit,
      total,
      totalPages,
      hasPrev: page > 1,
      hasNext: page < totalPages,
      prevPage: page > 1 ? page - 1 : null,
      nextPage: page < totalPages ? page + 1 : null
    }
  }

  /**
   * Update routine status (enabled/disabled).
   */
  async updateStatus(id: string, status: 'enabled' | 'disabled') {
    const routine = await this.prisma.routine.update({
      where: { id },
      data: { status, updatedAt: new Date() } as any,
      include: this.includeRoutine
    })
    return routine
  }

  /**
   * Update routine visibility (public/private).
   */
  async updateVisibility(id: string, isPublic: boolean) {
    const routine = await this.prisma.routine.update({
      where: { id },
      data: { isPublic, updatedAt: new Date() } as any,
      include: this.includeRoutine
    })
    return routine
  }
}
