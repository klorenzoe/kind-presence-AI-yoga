import { PrismaClient } from '@prisma/client'
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager'

let prismaInstance: PrismaClient | null = null
let databaseUrl: string | null = null

// Fetch database URL from Secrets Manager or environment
const getDatabaseUrl = async (): Promise<string> => {
  // Check if DATABASE_URL is already set (for local development)
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL
  }

  // For Lambda, fetch from Secrets Manager
  const secretArn = process.env.NEON_SECRET_ARN
  if (!secretArn) {
    throw new Error('Missing NEON_SECRET_ARN environment variable')
  }

  const client = new SecretsManagerClient({})
  const command = new GetSecretValueCommand({ SecretId: secretArn })
  const response = await client.send(command)
  
  if (!response.SecretString) {
    throw new Error('Secret has no string value')
  }

  const secret = JSON.parse(response.SecretString)
  return secret.connection_string
}

// Initialize Prisma client (lazy, async)
export const getPrismaClient = async (): Promise<PrismaClient> => {
  if (prismaInstance) {
    return prismaInstance
  }

  if (!databaseUrl) {
    databaseUrl = await getDatabaseUrl()
  }

  prismaInstance = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl
      }
    }
  })

  return prismaInstance
}

// For backward compatibility - synchronous access (only works after initialization)
export const prisma = new Proxy({} as PrismaClient, {
  get(_, prop) {
    if (!prismaInstance) {
      throw new Error('Prisma not initialized. Call getPrismaClient() first.')
    }
    return (prismaInstance as any)[prop]
  }
})
