import { CognitoJwtVerifier } from 'aws-jwt-verify'

export type AuthenticatedUser = {
  userId: string
  sub: string
  email?: string
  username?: string
  nickname?: string
}

/**
 * AuthService
 *
 * Handles JWT token verification for AWS Cognito.
 */
export class AuthService {
  private verifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null

  constructor() {
    const userPoolId = process.env.COGNITO_USER_POOL_ID
    const clientId = process.env.COGNITO_CLIENT_ID

    if (!userPoolId || !clientId) {
      console.warn(
        '[AuthService] COGNITO_USER_POOL_ID or COGNITO_CLIENT_ID not set. Authentication will be disabled.'
      )
      return
    }

    this.verifier = CognitoJwtVerifier.create({
      userPoolId,
      tokenUse: 'id',
      clientId
    })
  }

  /**
   * Check if the service is properly configured.
   */
  isConfigured(): boolean {
    return this.verifier !== null
  }

  /**
   * Verify a Cognito JWT token and extract user information.
   * Returns null if token is invalid or service is not configured.
   */
  async verifyToken(token: string): Promise<AuthenticatedUser | null> {
    if (!this.verifier) {
      console.warn(
        '[AuthService] Verifier not configured, skipping verification'
      )
      return null
    }

    try {
      const payload = await this.verifier.verify(token)

      const nickname = payload['nickname'] as string | undefined

      return {
        userId: nickname ?? payload.sub,
        sub: payload.sub,
        email: payload['email'] as string | undefined,
        username: payload['cognito:username'] as string | undefined,
        nickname
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      console.debug(`[AuthService] Token verification failed: ${errorMessage}`)
      return null
    }
  }

  /**
   * Extract the Bearer token from an Authorization header.
   */
  extractBearerToken(authHeader: string | undefined): string | null {
    if (!authHeader) return null

    const parts = authHeader.split(' ')
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      return null
    }

    return parts[1]
  }
}

// Singleton instance
let authService: AuthService | null = null

export function getAuthService(): AuthService {
  authService ??= new AuthService()
  return authService
}
