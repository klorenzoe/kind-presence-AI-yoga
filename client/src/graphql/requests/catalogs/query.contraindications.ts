'use client';
import { gql } from '../../__generated__';

export const QUERY_CONTRAINDICATIONS = gql(`
query Contraindications {
  contraindications {
    id
    displayName
  }
}
`);
