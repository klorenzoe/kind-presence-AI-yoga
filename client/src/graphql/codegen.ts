import { CodegenConfig } from '@graphql-codegen/cli';

const graphqlServer = process.env.NEXT_PUBLIC_GRAPHQL_SERVER || '';

const config: CodegenConfig = {
  schema: graphqlServer,
  documents: ['src/graphql/requests/*.ts', 'src/graphql/requests/*/*.ts'],
  generates: {
    './src/graphql/__generated__/': {
      preset: 'client',
      presetConfig: {
        gqlTagName: 'gql',
      },
    },
    './src/graphql/__generated__/types.ts': {
      plugins: ['typescript', 'typescript-operations'],
    },
  },
};

export default config;
