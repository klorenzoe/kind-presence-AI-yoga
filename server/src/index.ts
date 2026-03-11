import express from 'express'
import { createApolloServer } from './graphql/server'
import { expressMiddleware } from '@as-integrations/express5'
import { getPrismaClient } from './prisma'
import { YogaPoseDataSource } from './graphql/datasources/yoga/pose.datasource'
import { CatalogDataSource } from './graphql/datasources/yoga/catalogs.datasource'
import cors from 'cors'
import { YogaRoutineDataSource } from './graphql/datasources/yoga/routine.datasource'
import { getAuthService } from './services/auth.services'

const app = express()
const port = Number(process.env.PORT) || 3000

const apolloServer = createApolloServer()
const authService = getAuthService()

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

const startServer = async () => {
  const prisma = await getPrismaClient()

  await apolloServer.start()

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
            pose: new YogaPoseDataSource(prisma, cache),
            catalog: new CatalogDataSource(prisma, cache),
            routine: new YogaRoutineDataSource(prisma, cache)
          },
          prisma,
          userId
        }
      }
    })
  )

  app.listen(port, () => {
    console.log(`Server listening on port ${port}`)
    console.log(`GraphQL endpoint: http://localhost:${port}/graphql`)
  })
}

startServer().catch(console.error)
