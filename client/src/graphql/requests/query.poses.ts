'use client';
import { gql } from '../__generated__';

export const QUERY_POSES = gql(`
  query Poses($pagination: PaginationInput, $filter: PoseFilter) {
    poses(pagination: $pagination, filter: $filter) {
      items {
        id
        difficulty {
          displayName
          color
          icon
        }
        slug
        englishName
        spanishName
        sanskritName
        sanskritUtf8
        images {
          idx
          imageUrl
        }
        categories {
          displayName
          color
          icon
        }
        props {
          prop {
            displayName
          }
        }
        contraindications {
          displayName
        }
        chakras {
          displayName
          sanskritName
          color
        }
      }
      total
      totalPages
      prevPage
      pageSize
      page
      nextPage
      hasPrev
      hasNext
    }
  }
`);
