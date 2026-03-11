import {
  CognitoIdentityProviderClient,
  AdminDisableUserCommand,
  ListUsersCommand
} from '@aws-sdk/client-cognito-identity-provider'

/**
 * CognitoService
 *
 * Handles user management operations with AWS Cognito.
 */
export class CognitoService {
  private readonly client: CognitoIdentityProviderClient
  private readonly userPoolId: string

  constructor() {
    const region = process.env.AWS_REGION ?? 'us-west-2'
    const userPoolId = process.env.COGNITO_USER_POOL_ID

    if (!userPoolId) {
      console.warn(
        '[CognitoService] COGNITO_USER_POOL_ID not set. User deactivation will be disabled.'
      )
    }

    this.userPoolId = userPoolId ?? ''

    // Let the SDK use the default credential provider chain
    // This automatically handles temporary credentials (including session token)
    // from Lambda IAM roles, environment variables, or instance profiles
    this.client = new CognitoIdentityProviderClient({ region })
  }

  /**
   * Check if the service is properly configured.
   */
  isConfigured(): boolean {
    return Boolean(this.userPoolId)
  }

  /**
   * Disable a user in Cognito.
   * This prevents the user from signing in.
   */
  async disableUser(username: string): Promise<boolean> {
    if (!this.userPoolId) {
      console.error(
        '[CognitoService] Cannot disable user: COGNITO_USER_POOL_ID not configured'
      )
      return false
    }

    try {
      const command = new AdminDisableUserCommand({
        UserPoolId: this.userPoolId,
        Username: username
      })

      await this.client.send(command)

      console.log(
        `[CognitoService] User disabled successfully: ${username} (reason: offensive content)`
      )
      return true
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      console.error(
        `[CognitoService] Failed to disable user ${username}: ${errorMessage}`
      )
      return false
    }
  }

  /**
   * Check if a nickname is unique in the Cognito user pool.
   * Returns true if the nickname is not used by any user.
   * Note: Since nickname is not a searchable attribute in Cognito,
   * we fetch users and check client-side.
   */
  async isNicknameUnique(nickname: string): Promise<boolean> {
    if (!this.userPoolId) {
      console.error(
        '[CognitoService] Cannot check nickname: COGNITO_USER_POOL_ID not configured'
      )
      throw new Error('Cognito service not configured')
    }

    try {
      let paginationToken: string | undefined
      const normalizedNickname = nickname.toLowerCase()

      do {
        const command = new ListUsersCommand({
          UserPoolId: this.userPoolId,
          PaginationToken: paginationToken,
          Limit: 60
        })

        const response = await this.client.send(command)

        // Check if any user has this nickname
        const found = response.Users?.some(user => {
          const nicknameAttr = user.Attributes?.find(
            attr => attr.Name === 'nickname'
          )
          return nicknameAttr?.Value?.toLowerCase() === normalizedNickname
        })

        if (found) {
          return false // Nickname is taken
        }

        paginationToken = response.PaginationToken
      } while (paginationToken)

      return true // Nickname is available
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      console.error(
        `[CognitoService] Failed to check nickname uniqueness: ${errorMessage}`
      )
      throw new Error('Failed to check nickname uniqueness')
    }
  }
}

// Singleton instance
let cognitoService: CognitoService | null = null

export function getCognitoService(): CognitoService {
  cognitoService ??= new CognitoService()
  return cognitoService
}
