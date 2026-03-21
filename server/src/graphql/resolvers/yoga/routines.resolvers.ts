import { Prisma } from '@prisma/client'
import { RoutineFilter, RoutinePoseInput } from '../../types'
import { DataSourceContext } from '../../context'
import { mapRoutine } from '../../mappers/routines.mappers'
import { RoutineRecommender } from '../../../recommenders'
import { createRoutineGenerator } from '../../../services/routine-generator.services'
import { mapPose } from '../../mappers/yoga.mappers'
import { getContentModerationService } from '../../../services/content-moderation.services'
import { getCognitoService } from '../../../services/cognito.services'
import { requireAuth } from '../../../utils/auth.guard'
import { getNotificationService } from '../../../services/notification.services'

export const routinesResolvers = {
  Query: {
    async routine(_: any, { id }: { id: string }, ctx: DataSourceContext) {
      const routine = await ctx.dataSources.routine.getById(id)
      if (!routine) {
        throw new Error('Not found routine')
      }

      return mapRoutine(routine)
    },

    /**
     * Get routines owned by the authenticated user.
     * Only shows enabled routines.
     * Requires authentication.
     */
    async myRoutines(
      _: any,
      args: { page?: number; limit?: number },
      ctx: DataSourceContext
    ) {
      requireAuth(ctx)

      const page = Math.max(args.page ?? 1, 1)
      const limit = Math.min(Math.max(args.limit ?? 20, 1), 100)

      const r = await ctx.dataSources.routine.search({
        filter: { ownerId: ctx.userId, status: 'enabled' },
        page,
        limit
      })

      const routines = r.items.map(x => mapRoutine(x))
      return { ...r, items: routines }
    },

    async routines(
      _: any,
      args: { filter?: RoutineFilter; page?: number; limit?: number },
      ctx: DataSourceContext
    ) {
      const page = Math.max(args.page ?? 1, 1)
      const limit = Math.min(Math.max(args.limit ?? 20, 1), 100)
      const text = args.filter?.text?.trim()

      const r = await ctx.dataSources.routine.search({
        filter: args.filter
          ? {
              ...args.filter,
              ownerId: args.filter.ownerId ?? undefined,
              isPublic: true
            }
          : { isPublic: true },
        page,
        limit,
        text
      })

      const routines = r.items.map(x => mapRoutine(x))

      return { ...r, items: routines }
    },

    /**
     * Suggest routines based on semantic search.
     * Requires authentication.
     */
    async suggestRoutines(
      _: unknown,
      {
        input
      }: {
        input: {
          query: string
          ownerId?: string
          level?: string
          tagsAny?: string[]
        }
      },
      ctx: DataSourceContext
    ) {
      requireAuth(ctx)

      // Input validation - limit query length to prevent abuse
      const maxQueryLength = 500
      const sanitizedQuery = input.query.slice(0, maxQueryLength).trim()

      if (!sanitizedQuery) {
        return {
          suggestions: [],
          message: 'Please provide a description of what you are looking for.'
        }
      }

      const recommender = new RoutineRecommender(ctx.prisma)

      const suggestions = await recommender.suggest({
        query: sanitizedQuery,
        ownerId: input.ownerId,
        level: input.level,
        tagsAny: input.tagsAny,
        threshold: 0.7, // 70% confidence - balance between precision and recall
        limit: 10
      })

      if (suggestions.length === 0) {
        return {
          suggestions: [],
          message:
            "I don't have a routine that matches your request with enough confidence, but we can create one together!"
        }
      }

      // Fetch full routine objects for each suggestion
      const suggestionsWithRoutines = await Promise.all(
        suggestions.map(async s => {
          const routine = await ctx.dataSources.routine.getById(s.routineId)
          return {
            routineId: s.routineId,
            similarity: s.similarity,
            routine: routine ? await mapRoutine(routine) : null
          }
        })
      )

      return {
        suggestions: suggestionsWithRoutines,
        message: null
      }
    },

    async generateRoutine(
      _: unknown,
      {
        input
      }: {
        input: {
          description: string
          poseCount: number
          level: string
          categories?: string[]
          avoidContraindications?: string[]
        }
      },
      ctx: DataSourceContext
    ) {
      // Validate inputs
      if (!input.description.trim()) {
        return {
          routine: null,
          message: 'Please provide a description of the routine you want.'
        }
      }

      if (input.poseCount < 1 || input.poseCount > 30) {
        return {
          routine: null,
          message: 'Pose count must be between 1 and 30.'
        }
      }

      const validLevels = ['beginner', 'intermediate', 'advanced']
      if (!validLevels.includes(input.level)) {
        return {
          routine: null,
          message: `Level must be one of: ${validLevels.join(', ')}`
        }
      }

      // Content moderation check
      const moderationService = getContentModerationService()
      const allContent = [
        input.description,
        ...(input.categories ?? []),
        ...(input.avoidContraindications ?? [])
      ].join(' ')

      const moderationResult =
        await moderationService.moderateContent(allContent)

      if (moderationResult.isOffensive) {
        console.warn(
          `[generateRoutine] Offensive content detected from user ${ctx.userId ?? 'unknown'}:`,
          {
            reason: moderationResult.reason,
            categories: moderationResult.categories
          }
        )

        // Deactivate user in Cognito if we have their username
        if (ctx.userId) {
          const cognitoService = getCognitoService()
          if (cognitoService.isConfigured()) {
            await cognitoService.disableUser(ctx.userId)
            console.warn(
              `[generateRoutine] User ${ctx.userId} has been deactivated due to offensive content`
            )
          }
        }

        return {
          routine: null,
          message:
            'Offensive content error. Your request has been flagged and your account has been disabled.'
        }
      }

      const generator = createRoutineGenerator(ctx.prisma)

      const generated = await generator.generate({
        description: input.description,
        poseCount: input.poseCount,
        level: input.level,
        categories: input.categories,
        avoidContraindications: input.avoidContraindications
      })

      if (!generated) {
        return {
          routine: null,
          message:
            'Could not generate a routine. Please try again with different parameters.'
        }
      }

      // Fetch full pose objects for each generated pose
      const posesWithDetails = await Promise.all(
        generated.poses.map(async gp => {
          const poseData = await ctx.dataSources.pose.getByIdWithRelations(
            gp.poseId
          )
          return {
            poseId: gp.poseId,
            position: gp.position,
            timeSeconds: gp.timeSeconds,
            notes: gp.notes,
            pose: poseData ? await mapPose(poseData) : null
          }
        })
      )

      return {
        routine: {
          name: generated.name,
          description: generated.description,
          level: generated.level,
          tags: generated.tags,
          emojis: generated.emojis,
          poses: posesWithDetails
        },
        message: null
      }
    }
  },
  Mutation: {
    /**
     * Create a new routine.
     * Requires authentication.
     */
    async createRoutine(
      _: unknown,
      {
        input
      }: {
        input: {
          name: string
          description?: string | null
          cardColor?: string | null
          tags?: string[] | null
          level?: string | null
          emojis?: string | null
          embedding?: number[] | null
          poses: RoutinePoseInput[]
        }
      },
      ctx: DataSourceContext
    ) {
      requireAuth(ctx)

      const name = input.name.trim()
      if (!name) {
        throw new Error('Name is required')
      }

      const routine = await ctx.dataSources.routine.create({
        ownerId: ctx.userId,
        name: input.name,
        description: input.description ?? null,
        cardColor: input.cardColor ?? null,
        level: input.level ?? null,
        emojis: input.emojis ?? null,
        poses: input.poses,
        tags: input.tags ?? []
      })

      if (!routine) {
        throw new Error('Error on create Routine')
      }

      // Fire-and-forget notification (non-blocking)
      getNotificationService()
        .notifyNewRoutine(routine.name)
        .catch(() => {})

      return mapRoutine(routine)
    },

    /**
     * Edit an existing routine.
     * Requires authentication. User can only edit their own routines.
     */
    async editRoutine(
      _: unknown,
      {
        input
      }: {
        input: {
          id: string
          name?: string | null
          description?: string | null
          cardColor?: string | null
          tags?: string[] | null
          level?: string | null
          emojis?: string | null
          embedding?: number[] | null
          poses: RoutinePoseInput[]
        }
      },
      ctx: DataSourceContext
    ) {
      requireAuth(ctx)

      // Verify the user owns this routine
      const existingRoutine = await ctx.dataSources.routine.getById(input.id)
      if (!existingRoutine) {
        throw new Error('Routine not found')
      }
      if (existingRoutine.ownerId !== ctx.userId) {
        throw new Error('You do not have permission to edit this routine')
      }

      const data: Prisma.RoutineUpdateInput = {}

      if (input.name !== undefined) {
        const trimmed = (input.name ?? '').trim()
        if (!trimmed) throw new Error('Name cannot be empty')
        data.name = trimmed
      }
      if (input.description !== undefined) data.description = input.description
      if (input.cardColor !== undefined) data.cardColor = input.cardColor
      if (input.tags !== undefined) data.tags = input.tags ?? undefined
      if (input.level !== undefined) data.level = input.level
      if (input.emojis !== undefined) data.emojis = input.emojis

      const routine = await ctx.dataSources.routine.edit({
        id: input.id,
        poses: input.poses,
        cardColor: input.cardColor,
        description: input.description,
        embedding: input.embedding,
        level: input.level,
        emojis: input.emojis,
        name: input.name ?? '',
        tags: input.tags
      })

      if (!routine) {
        throw new Error('Error on edit Routine')
      }

      return mapRoutine(routine)
    },

    /**
     * Update routine status (enabled/disabled).
     * Requires authentication. User can only update their own routines.
     */
    async updateRoutineStatus(
      _: unknown,
      { id, status }: { id: string; status: 'enabled' | 'disabled' },
      ctx: DataSourceContext
    ) {
      requireAuth(ctx)

      const existingRoutine = await ctx.dataSources.routine.getById(id)
      if (!existingRoutine) {
        throw new Error('Routine not found')
      }
      if (existingRoutine.ownerId !== ctx.userId) {
        throw new Error('You do not have permission to update this routine')
      }

      if (status !== 'enabled' && status !== 'disabled') {
        throw new Error('Status must be "enabled" or "disabled"')
      }

      const routine = await ctx.dataSources.routine.updateStatus(id, status)
      return mapRoutine(routine)
    },

    /**
     * Update routine visibility (public/private).
     * Requires authentication. User can only update their own routines.
     */
    async updateRoutineVisibility(
      _: unknown,
      { id, isPublic }: { id: string; isPublic: boolean },
      ctx: DataSourceContext
    ) {
      requireAuth(ctx)

      const existingRoutine = await ctx.dataSources.routine.getById(id)
      if (!existingRoutine) {
        throw new Error('Routine not found')
      }
      if (existingRoutine.ownerId !== ctx.userId) {
        throw new Error('You do not have permission to update this routine')
      }

      const routine = await ctx.dataSources.routine.updateVisibility(
        id,
        isPublic
      )
      return mapRoutine(routine)
    }
  }
}
