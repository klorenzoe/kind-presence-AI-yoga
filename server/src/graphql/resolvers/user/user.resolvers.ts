import { Resolvers } from '../../types'
import { DataSourceContext } from '../../context'
import { requireAuth } from '../../../utils/auth.guard'
import { getNotificationService } from '../../../services/notification.services'

export const userResolvers: Resolvers = {
  Query: {
    /**
     * Check if a nickname is unique in the database.
     * Returns true if the nickname is available (not used by any user).
     */
    isNicknameUnique: async (
      _: unknown,
      args: { nickname: string },
      ctx: DataSourceContext
    ): Promise<boolean> => {
      const { nickname } = args

      if (!nickname || nickname.trim().length === 0) {
        throw new Error('Nickname is required')
      }

      const normalizedNickname = nickname.trim().toLowerCase()

      // Check if nickname exists in the database
      const existing = await ctx.prisma.userNickname.findFirst({
        where: {
          nickname: {
            equals: normalizedNickname,
            mode: 'insensitive'
          }
        }
      })

      return !existing // true if available, false if taken
    }
  },

  Mutation: {
    /**
     * Register a nickname for the authenticated user.
     * This should be called after successful Cognito sign-up.
     */
    registerNickname: async (
      _: unknown,
      args: { nickname: string },
      ctx: DataSourceContext
    ): Promise<boolean> => {
      requireAuth(ctx)

      const { nickname } = args
      const cognitoId = ctx.userId!

      if (!nickname || nickname.trim().length === 0) {
        throw new Error('Nickname is required')
      }

      const normalizedNickname = nickname.trim().toLowerCase()

      // Check if user already has a nickname
      const existingForUser = await ctx.prisma.userNickname.findUnique({
        where: { cognitoId }
      })

      if (existingForUser) {
        throw new Error('User already has a registered nickname')
      }

      // Check if nickname is already taken
      const existingNickname = await ctx.prisma.userNickname.findFirst({
        where: {
          nickname: {
            equals: normalizedNickname,
            mode: 'insensitive'
          }
        }
      })

      if (existingNickname) {
        throw new Error('Nickname is already taken')
      }

      // Register the nickname
      await ctx.prisma.userNickname.create({
        data: {
          cognitoId,
          nickname: normalizedNickname
        }
      })

      // Fire-and-forget notification (non-blocking)
      getNotificationService()
        .notifyNewRegistration(normalizedNickname)
        .catch(() => {})

      return true
    }
  }
}
