'use client';
import { gql } from '@apollo/client';
import { RoutineCardData } from '@/src/components/yoga/routines/routine-card';

// Types for suggestRoutines query (manually defined since not in generated types yet)
export interface SuggestRoutinesInput {
  query: string;
  level?: string;
  tagsAny?: string[];
  ownerId?: string;
}

export interface RoutineSuggestion {
  routineId: string;
  similarity: number;
  routine: RoutineCardData;
}

export interface SuggestRoutinesResponse {
  suggestRoutines: {
    suggestions: RoutineSuggestion[];
    message?: string | null;
  };
}

export interface SuggestRoutinesVariables {
  input: SuggestRoutinesInput;
}

export const QUERY_SUGGEST_ROUTINES = gql`
  query SuggestRoutines($input: SuggestRoutinesInput!) {
    suggestRoutines(input: $input) {
      suggestions {
        routineId
        similarity
        routine {
          id
          ownerId
          name
          description
          cardColor
          tags
          level
          emojis
          poses {
            pose {
              images {
                imageUrl
              }
            }
          }
        }
      }
      message
    }
  }
`;
