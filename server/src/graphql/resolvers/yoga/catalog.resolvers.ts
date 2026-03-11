import type { CatalogDataSource } from '../../datasources/yoga/catalogs.datasource'

type Ctx = {
  dataSources: {
    catalog: CatalogDataSource
  }
}

export const catalogResolvers = {
  Query: {
    poseDifficulties: async (
      _parent: unknown,
      _args: unknown,
      ctx: Ctx,
      info: any
    ) => {
      info?.cacheControl?.setCacheHint?.({ maxAge: 300, scope: 'PUBLIC' })
      return ctx.dataSources.catalog.poseDifficulties(300)
    },

    poseCategories: async (
      _parent: unknown,
      _args: unknown,
      ctx: Ctx,
      info: any
    ) => {
      info?.cacheControl?.setCacheHint?.({ maxAge: 300, scope: 'PUBLIC' })
      return ctx.dataSources.catalog.poseCategories(300)
    },
    contraindications: async (
      _parent: unknown,
      _args: unknown,
      ctx: Ctx,
      info: any
    ) => {
      info?.cacheControl?.setCacheHint?.({ maxAge: 300, scope: 'PUBLIC' })
      return ctx.dataSources.catalog.Contraindications(300)
    },

    chakras: async (_parent: unknown, _args: unknown, ctx: Ctx, info: any) => {
      info?.cacheControl?.setCacheHint?.({ maxAge: 300, scope: 'PUBLIC' })
      return ctx.dataSources.catalog.Chakras(300)
    }
  }
}
