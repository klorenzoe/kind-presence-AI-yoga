'use client';
import { gql } from '../../__generated__';

export const QUERY_CATEGORIES = gql(`
  query PoseCategories {
  poseCategories {
    id
    displayName
    sortOrder
    color
    icon
  }
}
`);
