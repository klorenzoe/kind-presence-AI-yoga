'use client';
import { gql } from '@apollo/client';

// For public routines page - uses filter
export const QUERY_ROUTINES = gql`
  query Routines($filter: RoutineFilter, $page: Int, $limit: Int) {
    routines(filter: $filter, page: $page, limit: $limit) {
      items {
        id
        name
        description
        level
        status
        isPublic
        tags
        ownerId
        emojis
        cardColor
        poses {
          position
          pose {
            id
            englishName
            images {
              imageUrl
            }
          }
        }
      }
      page
      total
      totalPages
    }
  }
`;

// For my-routines page - returns only user's routines
export const QUERY_MY_ROUTINES = gql`
  query MyRoutines($page: Int, $limit: Int) {
    myRoutines(page: $page, limit: $limit) {
      items {
        id
        name
        description
        level
        status
        isPublic
        tags
        emojis
        cardColor
        createdAt
        updatedAt
        poses {
          position
          timeSeconds
          pose {
            id
            englishName
            images {
              imageUrl
            }
          }
        }
      }
      page
      pageSize
      total
      totalPages
      hasNext
      hasPrev
    }
  }
`;
