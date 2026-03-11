'use client';
import { gql } from '@apollo/client';

export const MUTATION_UPDATE_ROUTINE_STATUS = gql`
  mutation UpdateRoutineStatus($id: ID!, $status: RoutineStatus!) {
    updateRoutineStatus(id: $id, status: $status) {
      id
      name
      status
    }
  }
`;
