'use client';
import { gql } from '@apollo/client';

export const MUTATION_EDIT_ROUTINE = gql`
  mutation EditRoutine($input: EditRoutineInput!) {
    editRoutine(input: $input) {
      id
      name
    }
  }
`;
