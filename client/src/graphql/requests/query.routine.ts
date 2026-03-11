'use client';
import { gql } from '@apollo/client';

export const QUERY_ROUTINE = gql`
  query Query($routineId: ID!) {
    routine(id: $routineId) {
      id
      ownerId
      name
      description
      cardColor
      tags
      level
      emojis
      createdAt
      updatedAt
      poses {
        timeSeconds
        position
        poseId
        notes
        pose {
          slug
          id
          englishName
          images {
            imageUrl
            idx
          }
        }
      }
    }
  }
`;
