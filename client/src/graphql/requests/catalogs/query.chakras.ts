'use client';
import { gql } from '../../__generated__';

export const QUERY_CHAKRAS = gql(`
query Chakras {
  chakras {
    id
    displayName
    sanskritName
    sortOrder
    color
  }
}
`);
