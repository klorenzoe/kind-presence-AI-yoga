'use client';
import { gql } from '@apollo/client';

// Types for generateRoutine query
export interface GenerateRoutineInput {
  description: string;
  poseCount: number;
  level: string;
  avoidContraindications?: string[];
}

export interface GeneratedRoutinePose {
  position: number;
  timeSeconds?: number | null;
  notes?: string | null;
  pose: {
    id: string;
    englishName?: string | null;
    sanskritName?: string | null;
    slug?: string | null;
    difficulty?: {
      displayName: string;
    } | null;
    images: Array<{
      imageUrl: string;
      idx: number;
    }>;
  };
}

export interface GeneratedRoutine {
  name: string;
  description?: string | null;
  level?: string | null;
  tags?: string[] | null;
  emojis?: string | null;
  poses: GeneratedRoutinePose[];
}

export interface GenerateRoutineResponse {
  generateRoutine: {
    routine: GeneratedRoutine;
    message?: string | null;
  };
}

export interface GenerateRoutineVariables {
  input: GenerateRoutineInput;
}

export const QUERY_GENERATE_ROUTINE = gql`
  query GenerateRoutine($input: GenerateRoutineInput!) {
    generateRoutine(input: $input) {
      routine {
        name
        description
        level
        tags
        emojis
        poses {
          position
          timeSeconds
          notes
          pose {
            id
            englishName
            sanskritName
            slug
            difficulty {
              displayName
            }
            images {
              imageUrl
              idx
            }
          }
        }
      }
      message
    }
  }
`;

// Keep old name for backward compatibility
export const MUTATION_GENERATE_ROUTINE = QUERY_GENERATE_ROUTINE;
