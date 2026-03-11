/**
 * AWS Lambda Handler for Express/Apollo Server
 *
 * This module wraps the Express application for use with AWS Lambda
 * using the serverless-http adapter.
 */

import serverless from 'serverless-http'
import express from 'express'
import { createApolloServer } from './graphql/server'
import { expressMiddleware } from '@as-integrations/express5'
import { getPrismaClient } from './prisma'
import type { PrismaClient } from '@prisma/client'
import { YogaPoseDataSource } from './graphql/datasources/yoga/pose.datasource'
import { CatalogDataSource } from './graphql/datasources/yoga/catalogs.datasource'
import cors from 'cors'
import { YogaRoutineDataSource } from './graphql/datasources/yoga/routine.datasource'
import { getAuthService } from './services/auth.services'

const app = express()
const apolloServer = createApolloServer()
const authService = getAuthService()

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', environment: 'lambda' })
})

// Flag to track if Apollo is started
let isApolloStarted = false
let prismaClient: PrismaClient | null = null

// Initialize Apollo Server and middleware
const initializeServer = async () => {
  if (!isApolloStarted) {
    // Initialize Prisma first
    prismaClient = await getPrismaClient()

    await apolloServer.start()
    isApolloStarted = true

    app.use(
      '/graphql',
      cors(),
      express.json(),
      expressMiddleware(apolloServer, {
        context: async ({ req }) => {
          const { cache } = apolloServer

          // Extract and verify the JWT token from Authorization header
          let userId: string | undefined
          const authHeader = req.headers.authorization
          const token = authService.extractBearerToken(authHeader)

          if (token) {
            const user = await authService.verifyToken(token)
            if (user) {
              userId = user.userId
            }
          }

          return {
            dataSources: {
              pose: new YogaPoseDataSource(prismaClient!, cache),
              catalog: new CatalogDataSource(prismaClient!, cache),
              routine: new YogaRoutineDataSource(prismaClient!, cache)
            },
            prisma: prismaClient!,
            userId
          }
        }
      })
    )
  }
}

// Create the serverless handler
const serverlessHandler = serverless(app, {
  binary: ['image/*', 'application/pdf'],
  basePath: '/prod'
})

// Lambda handler
export const handler = async (event: any, context: any) => {
  // Ensure Apollo is initialized
  await initializeServer()

  // Keep the connection alive for subsequent invocations
  context.callbackWaitsForEmptyEventLoop = false

  return serverlessHandler(event, context)
}
