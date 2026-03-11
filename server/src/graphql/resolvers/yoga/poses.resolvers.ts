import { mapPose } from '../../mappers/yoga.mappers'
import {
  InputMaybe,
  PaginationInput,
  PoseFilter,
  Resolvers,
  SuggestPosesInput
} from '../../types'
import { DataSourceContext } from '../../context'
import { PoseRecommender } from '../../../recommenders'
import { requireAuth } from '../../../utils/auth.guard'

export const yogaPosesResolvers: Resolvers = {
  Query: {
    _ping: () => {
      return 'pong'
    },
    pose: async (_, args, ctx: DataSourceContext, info: any) => {
      const { slug } = args
      if (!slug) throw new Error('Pose slug is required')

      // Endpoint Cache (Additional of Data Cache)
      if (info?.cacheControl) {
        info.cacheControl.setCacheHint({ maxAge: 60, scope: 'PUBLIC' })
      }

      const found = await ctx.dataSources.pose.getBySlug(args.slug)
      if (!found) throw new Error(`Pose with id ${args.slug} not found`)

      const pose = await mapPose(found)
      return found ? pose : null
    },
    poses: async (
      _parent: unknown,
      args: { filter?: PoseFilter | null; pagination?: PaginationInput | null },
      ctx: DataSourceContext,
      info: any
    ) => {
      if (info?.cacheControl) {
        info.cacheControl.setCacheHint({ maxAge: 60, scope: 'PUBLIC' })
      }

      const { filter, pagination } = args
      const result = await ctx.dataSources.pose.search(
        filter ?? null,
        pagination ?? null
      )
      const poses = await Promise.all(result.items.map(x => mapPose(x)))
      return { ...result, items: poses }
    },
    poseByEnglishName: async (
      _: any,
      args: { search?: InputMaybe<string>; limit?: number },
      ctx: DataSourceContext
    ) => {
      const text = (args.search ?? '').trim()
      const limit = Math.min(Math.max(args.limit ?? 50, 1), 100)
      const result = await ctx.dataSources.pose.searchByEnglishName({
        text,
        limit
      })

      const poses = await Promise.all(result.map(x => mapPose(x)))
      return poses
    },

    /**
     * Suggest poses based on semantic search.
     * Requires authentication.
     */
    suggestPoses: async (
      _: any,
      args: { input: SuggestPosesInput },
      ctx: DataSourceContext
    ) => {
      requireAuth(ctx)

      const { input } = args
      const recommender = new PoseRecommender(ctx.prisma)

      const suggestions = await recommender.suggest({
        query: input.query,
        limit: input.limit ?? 10,
        threshold: input.threshold ?? 0.8,
        difficultyId: input.difficultyId ?? undefined,
        isBackbend: input.isBackbend ?? undefined,
        isInversion: input.isInversion ?? undefined,
        isTwist: input.isTwist ?? undefined,
        categoriesAny: input.categoriesAny ?? undefined,
        excludeContraindications: input.excludeContraindications ?? undefined,
        chakrasAny: input.chakrasAny ?? undefined
      })

      if (suggestions.length === 0) {
        return {
          suggestions: [],
          message: `No poses found matching "${input.query}". Try a different search term.`
        }
      }

      // Fetch full pose data for each suggestion
      const suggestionsWithPoses = await Promise.all(
        suggestions.map(async s => {
          const poseData = await ctx.dataSources.pose.getByIdWithRelations(
            s.poseId
          )
          return {
            poseId: s.poseId,
            similarity: s.similarity,
            pose: poseData ? await mapPose(poseData) : null
          }
        })
      )

      return {
        suggestions: suggestionsWithPoses,
        message: null
      }
    }
  }
}
