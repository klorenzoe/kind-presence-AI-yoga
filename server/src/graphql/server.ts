import { ApolloServer, ApolloServerPlugin } from '@apollo/server'
import { typeDefs } from './schema'
import { yogaPosesResolvers } from './resolvers/yoga/poses.resolvers'
import { ApolloServerPluginLandingPageDisabled } from '@apollo/server/plugin/disabled'
import { DataSourceContext } from './context'
import responseCachePlugin from '@apollo/server-plugin-response-cache'
import { InMemoryLRUCache } from '@apollo/utils.keyvaluecache'
import { catalogResolvers } from './resolvers/yoga/catalog.resolvers'
import { routinesResolvers } from './resolvers/yoga/routines.resolvers'
import { userResolvers } from './resolvers/user/user.resolvers'

const cache = new InMemoryLRUCache({ maxSize: 1024 * 1024 * 50 }) // ~50MB
const plugins: ApolloServerPlugin<DataSourceContext>[] = [responseCachePlugin()]
const isDevEnv = Boolean(process.env.DEV_ENV || 'false')

if (!isDevEnv) {
  plugins.push(ApolloServerPluginLandingPageDisabled())
}

export const createApolloServer = () => {
  return new ApolloServer({
    typeDefs,
    resolvers: [
      yogaPosesResolvers,
      catalogResolvers,
      routinesResolvers,
      userResolvers
    ],
    plugins,
    cache,
    introspection: isDevEnv
  })
}
