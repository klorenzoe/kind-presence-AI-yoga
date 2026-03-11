import type { Prisma } from '@prisma/client'
import { PaginationInput, PoseFilter } from '../../types'
import { PrismaDataSource } from '../dataSource'

type PoseInclude = Prisma.PoseInclude

export class YogaPoseDataSource extends PrismaDataSource {
  private defaultInclude: PoseInclude = {
    difficulty: true,
    images: { orderBy: { idx: 'asc' } },
    categories: { include: { category: true } },
    props: { include: { prop: true } },
    contraindications: { include: { contraindication: true } },
    chakras: { include: { chakra: true } }
  }

  async getBySlug(slug: string) {
    const key = `pose:${slug}`
    return this.cacheWrap(key, 60, async () => {
      return this.prisma.pose.findUnique({
        where: { slug },
        include: {
          difficulty: true,
          images: { orderBy: { idx: 'asc' } },
          categories: { include: { category: true } },
          props: { include: { prop: true } },
          contraindications: { include: { contraindication: true } },
          chakras: { include: { chakra: true } }
        }
      })
    })
  }

  async getByIdWithRelations(id: string) {
    const key = `pose:id:${id}`
    return this.cacheWrap(key, 60, async () => {
      return this.prisma.pose.findUnique({
        where: { id },
        include: this.defaultInclude
      })
    })
  }

  async invalidatePose(id: string) {
    await this.cache.delete(`pose:${id}`)
  }

  async search(
    filter: PoseFilter | null | undefined,
    pagination: PaginationInput | null | undefined
  ) {
    const limit = Math.max(1, Math.min(100, pagination?.limit ?? 20))
    const page = pagination?.page ?? undefined

    if (filter?.text && filter.text.trim().length > 0) {
      return this.searchWithFTS(filter, limit, page)
    } else {
      return this.searchWithoutFTS(filter, limit, page)
    }
  }

  async searchByEnglishName(params: { text: string; limit: number }) {
    const { text, limit } = params
    return this.prisma.pose.findMany({
      where: {
        englishName: { contains: text, mode: 'insensitive' }
      },
      include: {
        difficulty: true,
        images: { orderBy: { idx: 'asc' } },
        categories: { include: { category: true } },
        props: { include: { prop: true } },
        contraindications: { include: { contraindication: true } },
        chakras: { include: { chakra: true } }
      },
      orderBy: [{ englishName: 'asc' }, { id: 'asc' }],
      take: limit
    })
  }

  private async searchWithoutFTS(
    filter: PoseFilter | null | undefined,
    limit: number,
    page?: number
  ) {
    const where = this.buildWhere(filter)

    // sane defaults & límites
    const pageSize = Math.min(Math.max(limit ?? 20, 1), 100)
    const currentPage = Math.max(page ?? 1, 1)
    const offset = (currentPage - 1) * pageSize

    const [items, total] = await this.prisma.$transaction([
      this.prisma.pose.findMany({
        where,
        include: this.defaultInclude,
        skip: offset,
        take: pageSize,
        // Orden estable para que el offset sea determinista
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }]
      }),
      this.prisma.pose.count({ where })
    ])

    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const hasPrev = currentPage > 1
    const hasNext = currentPage < totalPages

    return {
      items,
      page: currentPage,
      pageSize,
      total,
      totalPages,
      hasPrev,
      hasNext,
      prevPage: hasPrev ? currentPage - 1 : null,
      nextPage: hasNext ? currentPage + 1 : null
    }
  }

  private async searchWithFTS(
    filter: PoseFilter,
    limit: number,
    page?: number // número de página 1-based
  ) {
    const text = filter.text!.trim()

    // sane defaults
    const pageSize = Math.min(Math.max(limit ?? 20, 1), 100)
    const currentPage = Math.max(page ?? 1, 1)
    const offset = (currentPage - 1) * pageSize

    const [pageRows, totalRows] = await this.prisma.$transaction([
      this.prisma.$queryRawUnsafe<{ id: string }[]>(
        `
      SELECT id::text
      FROM yoga.poses
      WHERE tsv @@ plainto_tsquery('simple', $1)
      ORDER BY ts_rank(tsv, plainto_tsquery('simple', $1)) DESC, id ASC
      OFFSET $2 LIMIT $3
      `,
        text,
        offset,
        pageSize
      ),
      this.prisma.$queryRawUnsafe<{ count: bigint }[]>(
        `
      SELECT COUNT(*)::bigint AS count
      FROM yoga.poses
      WHERE tsv @@ plainto_tsquery('simple', $1)
      `,
        text
      )
    ])

    const total = Number(totalRows?.[0]?.count ?? 0)

    if (pageRows.length === 0) {
      const totalPages = Math.max(1, Math.ceil(total / pageSize))
      const hasPrev = currentPage > 1
      const hasNext = currentPage < totalPages
      return {
        items: [],
        page: currentPage,
        pageSize,
        total,
        totalPages,
        hasPrev,
        hasNext,
        prevPage: hasPrev ? currentPage - 1 : null,
        nextPage: hasNext ? currentPage + 1 : null
      }
    }

    const pageIds = pageRows.map(r => r.id)
    const whereExtra = this.buildWhere({ ...filter, text: undefined })

    const itemsRaw = await this.prisma.pose.findMany({
      where: { id: { in: pageIds }, ...whereExtra },
      include: this.defaultInclude
    })

    const byId = new Map(itemsRaw.map(i => [i.id, i]))
    const items = pageIds
      .map(id => byId.get(id))
      .filter(Boolean) as typeof itemsRaw

    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const hasPrev = currentPage > 1
    const hasNext = currentPage < totalPages

    return {
      items,
      page: currentPage,
      pageSize,
      total,
      totalPages,
      hasPrev,
      hasNext,
      prevPage: hasPrev ? currentPage - 1 : null,
      nextPage: hasNext ? currentPage + 1 : null
    }
  }

  private buildWhere(filter: PoseFilter | null | undefined): any {
    if (!filter) return {}

    const andClauses: any[] = []

    // difficultyId
    if (filter.difficultyId) {
      andClauses.push({ difficultyId: filter.difficultyId })
    }

    // categories (ALL)
    if (filter.categories && filter.categories.length > 0) {
      for (const catId of filter.categories) {
        andClauses.push({
          categories: { some: { categoryId: catId } }
        })
      }
    }

    // not_contains_contraindications
    if (
      filter.not_contains_contraindications &&
      filter.not_contains_contraindications.length > 0
    ) {
      andClauses.push({
        contraindications: {
          none: {
            contraindicationId: { in: filter.not_contains_contraindications }
          }
        }
      })
    }

    // chakras
    if (filter.chakras && filter.chakras.length > 0) {
      andClauses.push({
        chakras: {
          some: {
            chakraId: { in: filter.chakras }
          }
        }
      })
    }

    andClauses.push({ status: 'active' })

    if (andClauses.length === 0) return {}
    return { AND: andClauses }
  }
}
