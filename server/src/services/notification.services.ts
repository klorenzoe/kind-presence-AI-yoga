import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'

/**
 * NotificationService
 *
 * Sends email notifications via AWS SES.
 *
 * ENV variables:
 *   NOTIFICATION_EMAILS         - Comma-separated list of recipient email addresses
 *   NOTIFICATION_SENDER_EMAIL   - Verified SES sender address
 *   NOTIFY_ON_NEW_REGISTRATION  - Set to "true" to enable new-registration emails
 *   NOTIFY_ON_NEW_ROUTINE       - Set to "true" to enable new-routine emails
 */
export class NotificationService {
  private readonly client: SESClient
  private readonly recipients: string[]
  private readonly sender: string

  constructor() {
    const region = process.env.AWS_REGION ?? 'us-east-1'
    this.client = new SESClient({ region })

    const rawEmails = process.env.NOTIFICATION_EMAILS ?? ''
    this.recipients = rawEmails
      .split(',')
      .map(e => e.trim())
      .filter(e => e.length > 0)

    this.sender = process.env.NOTIFICATION_SENDER_EMAIL ?? ''
  }

  private isConfigured(): boolean {
    return this.recipients.length > 0 && this.sender.length > 0
  }

  private async sendEmail(subject: string, body: string): Promise<void> {
    if (!this.isConfigured()) {
      console.warn(
        '[NotificationService] Not configured: NOTIFICATION_EMAILS or NOTIFICATION_SENDER_EMAIL missing.'
      )
      return
    }

    const command = new SendEmailCommand({
      Source: this.sender,
      Destination: { ToAddresses: this.recipients },
      Message: {
        Subject: { Data: subject, Charset: 'UTF-8' },
        Body: { Text: { Data: body, Charset: 'UTF-8' } }
      }
    })

    try {
      await this.client.send(command)
      console.log(
        `[NotificationService] Email sent – "${subject}" → ${this.recipients.join(', ')}`
      )
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      console.error(`[NotificationService] Failed to send email: ${msg}`)
    }
  }

  async notifyNewRegistration(nickname: string): Promise<void> {
    if (process.env.NOTIFY_ON_NEW_REGISTRATION !== 'true') return

    await this.sendEmail(
      'kp 🌿: New user registered',
      `A new user has registered with nickname: ${nickname}`
    )
  }

  async notifyNewRoutine(
    routineName: string,
    ownerNickname?: string | null
  ): Promise<void> {
    if (process.env.NOTIFY_ON_NEW_ROUTINE !== 'true') return

    const owner = ownerNickname ? ` by ${ownerNickname}` : ''
    await this.sendEmail(
      'kp 🌿: New routine created',
      `A new routine has been created${owner}: "${routineName}"`
    )
  }
}

let instance: NotificationService | null = null

export function getNotificationService(): NotificationService {
  if (!instance) {
    instance = new NotificationService()
  }
  return instance
}
