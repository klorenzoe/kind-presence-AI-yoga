import { GraphQLError } from 'graphql'
import { DataSourceContext } from '../graphql/context'

/**
 * Throws a GraphQL authentication error if the user is not authenticated.
 * Use this guard at the beginning of resolvers that require authentication.
 */
export function requireAuth(
  ctx: DataSourceContext
): asserts ctx is DataSourceContext & { userId: string } {
  if (!ctx.userId) {
    throw new GraphQLError('You must be logged in to perform this action', {
      extensions: {
        code: 'UNAUTHENTICATED',
        http: { status: 401 }
      }
    })
  }
}

/**
 * Returns the authenticated user ID or throws an authentication error.
 * Convenience function that returns the userId for immediate use.
 */
export function getAuthenticatedUserId(ctx: DataSourceContext): string {
  requireAuth(ctx)
  return ctx.userId
}
