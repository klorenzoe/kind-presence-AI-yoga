import { PrismaClient } from '@prisma/client'
import { CatalogDataSource } from './datasources/yoga/catalogs.datasource'
import { YogaPoseDataSource } from './datasources/yoga/pose.datasource'
import { YogaRoutineDataSource } from './datasources/yoga/routine.datasource'

export type DataSourceContext = {
  dataSources: {
    pose: YogaPoseDataSource
    catalog: CatalogDataSource
    routine: YogaRoutineDataSource
  }
  prisma: PrismaClient
  /** Current authenticated user's username (from Cognito) */
  userId?: string
}
