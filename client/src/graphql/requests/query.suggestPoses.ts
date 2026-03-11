'use client';
import { gql } from '@apollo/client';

// Types for suggestPoses query
export interface SuggestPosesInput {
  query: string;
  limit?: number;
  threshold?: number;
  difficultyId?: string;
  isBackbend?: boolean;
}

export interface PoseSuggestion {
  poseId: string;
  similarity: number;
  pose: {
    id: string;
    slug: string;
    englishName: string;
    spanishName: string;
    sanskritUtf8?: string;
    difficulty?: {
      displayName: string;
      color: string;
    };
    images: {
      imageUrl: string;
    }[];
    categories: {
      displayName: string;
      color: string;
    }[];
    chakras: {
      displayName: string;
      color: string;
    }[];
  };
}

export interface SuggestPosesResponse {
  suggestPoses: {
    suggestions: PoseSuggestion[];
    message?: string | null;
  };
}

export interface SuggestPosesVariables {
  input: SuggestPosesInput;
}

export const QUERY_SUGGEST_POSES = gql`
  query SuggestPoses($input: SuggestPosesInput!) {
    suggestPoses(input: $input) {
      suggestions {
        poseId
        similarity
        pose {
          id
          slug
          englishName
          spanishName
          sanskritUtf8
          difficulty {
            displayName
            color
          }
          images {
            imageUrl
          }
          categories {
            displayName
            color
          }
          chakras {
            displayName
            color
          }
        }
      }
      message
    }
  }
`;
