'use client';
import { gql } from '../__generated__';

export const MUTATION_CREATE_ROUTINE = gql(`
mutation Mutation($input: CreateRoutineInput!) {
  createRoutine(input: $input) {
    name
  }
}
`);
