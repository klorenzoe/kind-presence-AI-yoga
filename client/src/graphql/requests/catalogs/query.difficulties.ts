'use client';
import { gql } from '../../__generated__';

export const QUERY_DIFFICULTIES = gql(`
query PoseDifficulties {
  poseDifficulties {
    id
    displayName
    sortOrder
    color
    icon
  }
}
`);
