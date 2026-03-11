import type { PrismaClient, Prisma } from '@prisma/client'
import type { KeyValueCache } from '@apollo/utils.keyvaluecache'
import { PrismaDataSource } from '../dataSource'

export class CatalogDataSource extends PrismaDataSource {
  async poseDifficulties(ttlSeconds = 300) {
    const cacheKey = 'catalog:poseDifficulties:v1'
    const cached = await this.cache.get(cacheKey)
    if (cached)
      return JSON.parse(cached) as Prisma.PoseDifficultyGetPayload<{}>[]

    const rows = await this.prisma.poseDifficulty.findMany({
      orderBy: { sortOrder: 'asc' }
    })

    await this.cache.set(cacheKey, JSON.stringify(rows), { ttl: ttlSeconds })
    return rows
  }

  async poseCategories(ttlSeconds = 300) {
    const cacheKey = 'catalog:poseCategories:v1'
    const cached = await this.cache.get(cacheKey)
    if (cached) return JSON.parse(cached) as Prisma.PoseCategoryGetPayload<{}>[]

    const rows = await this.prisma.poseCategory.findMany({
      orderBy: { sortOrder: 'asc' }
    })

    await this.cache.set(cacheKey, JSON.stringify(rows), { ttl: ttlSeconds })
    return rows
  }

  async Contraindications(ttlSeconds = 300) {
    const cacheKey = 'catalog:Contraindications:v1'
    const cached = await this.cache.get(cacheKey)
    if (cached)
      return JSON.parse(cached) as Prisma.ContraindicationGetPayload<{}>[]

    const rows = await this.prisma.contraindication.findMany()

    await this.cache.set(cacheKey, JSON.stringify(rows), { ttl: ttlSeconds })
    return rows
  }

  async Chakras(ttlSeconds = 300) {
    const cacheKey = 'catalog:Chakras:v1'
    const cached = await this.cache.get(cacheKey)
    if (cached)
      return JSON.parse(cached) as Prisma.PoseChakraPivotGetPayload<{}>[]

    const rows = await this.prisma.chakra.findMany()

    await this.cache.set(cacheKey, JSON.stringify(rows), { ttl: ttlSeconds })
    return rows
  }
}
