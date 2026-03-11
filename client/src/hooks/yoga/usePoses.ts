'use client';

import { useQuery } from '@apollo/client/react';
import { QUERY_CATEGORIES, QUERY_DIFFICULTIES } from '@/src/graphql/requests';

export function useGetCategories() {
  const { data, loading, error } = useQuery(QUERY_CATEGORIES);
  return {
    data: data?.poseCategories ?? [],
    isLoading: loading,
    error,
  };
}

export function useGetDifficulties() {
  const { data, loading, error } = useQuery(QUERY_DIFFICULTIES);
  return {
    data: data?.poseDifficulties ?? [],
    isLoading: loading,
    error,
  };
}
