import { KeyValueCache } from '@apollo/utils.keyvaluecache'
import { PrismaClient } from '@prisma/client'

// ISO 8601 date string pattern
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/

export class PrismaDataSource {
  constructor(
    protected prisma: PrismaClient,
    protected cache: KeyValueCache
  ) {}

  protected async cacheWrap<T>(
    key: string,
    ttl: number,
    fetcher: () => Promise<T>
  ): Promise<T> {
    const hit = await this.cache.get(key)
    if (hit) {
      return JSON.parse(hit, (_key, value) => {
        // Convert ISO date strings back to Date objects
        if (typeof value === 'string' && ISO_DATE_REGEX.test(value)) {
          return new Date(value)
        }
        return value
      }) as T
    }

    const fresh = await fetcher()
    await this.cache.set(
      key,
      JSON.stringify(fresh, (_key, value) =>
        typeof value === 'bigint' ? value.toString() : value
      ),
      { ttl }
    )
    return fresh
  }
}
