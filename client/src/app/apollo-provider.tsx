'use client';

import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { ApolloProvider } from '@apollo/client/react';
import { fetchAuthSession } from 'aws-amplify/auth';

const graphqlServer = process.env.NEXT_PUBLIC_GRAPHQL_SERVER || '';

const httpLink = new HttpLink({
  uri: graphqlServer,
});

const authLink = setContext(async (_, { headers }) => {
  try {
    const session = await fetchAuthSession();
    const idToken = session.tokens?.idToken?.toString();

    return {
      headers: {
        ...headers,
        ...(idToken && { Authorization: `Bearer ${idToken}` }),
      },
    };
  } catch {
    return { headers };
  }
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

export default function ApolloWrapper({ children }: { children: React.ReactNode }) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
