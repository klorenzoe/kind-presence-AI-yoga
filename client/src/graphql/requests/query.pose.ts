'use client';
import { gql } from '../__generated__';

export const QUERY_POSE = gql(`
  query Pose($slug: String!) {
  pose(slug: $slug) {
    id
    difficulty {
      displayName
      color
      icon
    }
    difficultyId
    slug
    englishName
    spanishName
    sanskritName
    sanskritUtf8
    description
    benefits
    breathPattern
    isInversion
    isBackbend
    isTwist
    balanceType
    plane
    source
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
      element
      seedMantra
      location
      qualities
      imbalances
    }
  }
}
`);
