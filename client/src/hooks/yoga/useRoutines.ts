'use client';

// Note: Routines are now fetched directly using Apollo useQuery in components
// with QUERY_ROUTINES and QUERY_ROUTINE from @/src/graphql/requests
//
// The catalog hooks below return empty arrays as placeholders.
// These should be migrated to GraphQL queries when the backend supports them.

export function useGetDifficulties() {
  return { data: [], isLoading: false, error: null };
}

export function useGetObjectives() {
  return { data: [], isLoading: false, error: null };
}

export function useGetDurations() {
  return { data: [], isLoading: false, error: null };
}

export function useGetPurposes() {
  return { data: [], isLoading: false, error: null };
}

export function useGetSpecialNeeds() {
  return { data: [], isLoading: false, error: null };
}
