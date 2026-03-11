'use client';

import LoadingGreenSpin from '@/src/components/spinners/loading-green-spin';
import MyRoutineCard from '@/src/components/yoga/routines/my-routine-card';
import RoutineFiltersSection, { SearchMode, AISearchInput } from '@/src/components/yoga/routines/routines-filters-section';
import { YogaRoutinesPageSize } from '@/src/constants/yoga.constants';
import { RoutineFilter } from '@/src/graphql/__generated__/types';
import {
  QUERY_MY_ROUTINES,
  QUERY_SUGGEST_ROUTINES,
  SuggestRoutinesResponse,
  SuggestRoutinesVariables,
  RoutineSuggestion,
} from '@/src/graphql/requests';
import { useQuery, useLazyQuery } from '@apollo/client/react';
import { Alert, Box, Button, Chip, Grid, Pagination, Typography } from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/src/contexts/auth-context';
import RequireAuth from '@/src/components/auth/require-auth';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import Link from 'next/link';
import { RoutineCardData } from '@/src/components/yoga/routines/routine-card';

export default function MyRoutines() {
  return (
    <RequireAuth>
      <MyRoutinesContent />
    </RequireAuth>
  );
}

function MyRoutinesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  // Get page from URL
  const urlPage = Number(searchParams.get('page')) || 1;

  const [searchMode, setSearchMode] = useState<SearchMode>('filters');
  const [filters, setFilters] = useState<RoutineFilter | undefined>(undefined);
  const [pageOverride, setPageOverride] = useState<number | null>(null);

  const page = pageOverride ?? urlPage;

  useEffect(() => {
    if (pageOverride !== null && urlPage === pageOverride) {
      setPageOverride(null);
    }
  }, [urlPage, pageOverride]);

  // Query args for myRoutines - fetch all when filtering, paginate otherwise
  const hasActiveFilters = filters && (filters.name || filters.text || filters.level || (filters.tagsAny && filters.tagsAny.length > 0));

  const queryArgs = useMemo(
    () => ({
      page: hasActiveFilters ? 1 : page,
      limit: hasActiveFilters ? 100 : YogaRoutinesPageSize, // Fetch more when filtering for client-side search
    }),
    [page, hasActiveFilters]
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      setPageOverride(null);
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', String(newPage));
      router.push(`/yoga/my-routines?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // My routines query - backend returns only current user's routines
  const {
    data: filtersData,
    loading: filtersLoading,
    error: filtersError,
  } = useQuery(QUERY_MY_ROUTINES, {
    variables: queryArgs,
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
    skip: searchMode === 'ai',
  });

  // AI search query - includes ownerId to filter by user's routines
  const [executeAISearch, { data: aiData, loading: aiLoading, error: aiError }] = useLazyQuery<
    SuggestRoutinesResponse,
    SuggestRoutinesVariables
  >(QUERY_SUGGEST_ROUTINES, {
    fetchPolicy: 'network-only',
  });

  const handleFiltersChange = useCallback(
    (newFilters: RoutineFilter) => {
      setFilters(newFilters);
      if (page !== 1) {
        setPageOverride(1);
      }
    },
    [page]
  );

  const handleModeChange = useCallback((mode: SearchMode) => {
    setSearchMode(mode);
  }, []);

  const handleAISearch = useCallback(
    (input: AISearchInput) => {
      executeAISearch({
        variables: {
          input: {
            query: input.query,
            level: input.level,
            tagsAny: input.tagsAny,
            ownerId: user?.email, // Filter AI search by user's routines
          },
        },
      });
    },
    [executeAISearch, user?.email]
  );

  // Determine what to show based on mode
  const isFiltersMode = searchMode === 'filters';
  const loading = isFiltersMode ? filtersLoading : aiLoading;
  const error = isFiltersMode ? filtersError : aiError;
  const showError = Boolean(error && (isFiltersMode ? !filtersData?.myRoutines : !aiData?.suggestRoutines));

  // Get routines based on mode with client-side filtering
  const allRoutines: RoutineCardData[] = filtersData?.myRoutines?.items ?? [];

  // Apply client-side filtering since myRoutines doesn't support filter param
  const filteredRoutines = useMemo(() => {
    if (!filters) return allRoutines;

    return allRoutines.filter((routine) => {
      // Filter by name (text search)
      if (filters.name || filters.text) {
        const searchText = (filters.name || filters.text || '').toLowerCase();
        const nameMatch = routine.name?.toLowerCase().includes(searchText);
        const descMatch = routine.description?.toLowerCase().includes(searchText);
        if (!nameMatch && !descMatch) return false;
      }

      // Filter by level
      if (filters.level && routine.level !== filters.level) {
        return false;
      }

      // Filter by tags (any match)
      if (filters.tagsAny && filters.tagsAny.length > 0) {
        const routineTags = routine.tags ?? [];
        const hasAnyTag = filters.tagsAny.some((tag) => routineTags.includes(tag));
        if (!hasAnyTag) return false;
      }

      return true;
    });
  }, [allRoutines, filters]);

  const myRoutines: RoutineCardData[] = isFiltersMode
    ? filteredRoutines
    : (aiData?.suggestRoutines.suggestions.map((s) => s.routine) ?? []);

  const aiMessage = aiData?.suggestRoutines.message;
  const aiSuggestions = aiData?.suggestRoutines.suggestions ?? [];

  return (
    <Grid
      container
      sx={{
        justifyContent: 'center',
        alignItems: 'center',
        px: 2,
      }}
    >
      <Grid size={12} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', pt: 4, pb: 2, gap: 2 }}>
        <Typography
          variant="h2"
          gutterBottom
          color="primary.main"
          sx={{
            fontWeight: 300,
            letterSpacing: '-0.02em',
          }}
        >
          My Routines
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          component={Link}
          href="/yoga/routines/create"
          sx={{
            backgroundColor: '#4a7c59',
            '&:hover': {
              backgroundColor: '#3d6b4a',
            },
          }}
        >
          Create Routine
        </Button>
      </Grid>

      {/* Filters */}
      <Grid size={12} p={1}>
        <RoutineFiltersSection
          onChange={handleFiltersChange}
          onAISearch={handleAISearch}
          onModeChange={handleModeChange}
          isAISearching={aiLoading}
        />
      </Grid>

      {/* AI Search Message */}
      {!isFiltersMode && aiMessage && (
        <Grid size={12} p={1}>
          <Alert severity="info" icon={<AutoAwesomeIcon />} sx={{ borderRadius: 2 }}>
            {aiMessage}
          </Alert>
        </Grid>
      )}

      {/* Content Area */}
      <MyRoutinesContentArea
        showError={showError}
        loading={loading}
        isFiltersMode={isFiltersMode}
        aiSuggestions={aiSuggestions}
        myRoutines={myRoutines}
        aiMessage={aiMessage}
        filtersData={filtersData}
        page={page}
        handlePageChange={handlePageChange}
      />
    </Grid>
  );
}

// Extracted component to reduce cognitive complexity
interface MyRoutinesContentAreaProps {
  showError: boolean;
  loading: boolean;
  isFiltersMode: boolean;
  aiSuggestions: RoutineSuggestion[];
  myRoutines: RoutineCardData[];
  aiMessage?: string | null;
  filtersData?: { myRoutines: { totalPages: number } };
  page: number;
  handlePageChange: (page: number) => void;
}

function MyRoutinesContentArea({
  showError,
  loading,
  isFiltersMode,
  aiSuggestions,
  myRoutines,
  aiMessage,
  filtersData,
  page,
  handlePageChange,
}: Readonly<MyRoutinesContentAreaProps>) {
  if (showError) {
    return <Typography>Something went wrong...</Typography>;
  }

  if (loading) {
    return <LoadingGreenSpin />;
  }

  // Empty state
  if (myRoutines.length === 0 && !aiMessage) {
    return (
      <Grid size={12} sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {isFiltersMode ? "You haven't created any routines yet" : 'Enter a search prompt to find your routines using AI.'}
          </Typography>
          {isFiltersMode && (
            <Button variant="outlined" startIcon={<AddIcon />} component={Link} href="/yoga/routines/create" sx={{ mt: 2 }}>
              Create Your First Routine
            </Button>
          )}
        </Box>
      </Grid>
    );
  }

  return (
    <>
      {/* AI Search Results Info */}
      {!isFiltersMode && aiSuggestions.length > 0 && (
        <Grid size={12} p={1}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Found {aiSuggestions.length} matching routine{aiSuggestions.length === 1 ? '' : 's'}
          </Typography>
        </Grid>
      )}

      {/* Routines */}
      <Grid container size={12} p={1}>
        {isFiltersMode
          ? myRoutines.map((rtn) => <MyRoutineCard key={rtn.id} routine={rtn} columnsPerCard={3} />)
          : aiSuggestions.map((suggestion) => (
              <Grid key={suggestion.routineId} size={3} p={1} sx={{ position: 'relative', display: 'flex' }}>
                <MyRoutineCard routine={suggestion.routine} columnsPerCard={12} />
                <Chip
                  icon={<AutoAwesomeIcon sx={{ fontSize: 14 }} />}
                  label={`${Math.round(suggestion.similarity * 100)}% match`}
                  size="small"
                  color="primary"
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    fontSize: '0.7rem',
                  }}
                />
              </Grid>
            ))}
      </Grid>

      {/* Pagination Area - only for filters mode */}
      {isFiltersMode && (
        <Grid size={12} sx={{ display: 'flex', justifyContent: 'right' }}>
          <Box
            sx={{
              position: 'fixed',
              bottom: 16,
              right: 16,
              backgroundColor: 'smokewhite',
              borderRadius: 2,
              boxShadow: 3,
              p: 1,
            }}
          >
            <Pagination
              count={filtersData?.myRoutines.totalPages ?? 0}
              page={page}
              color="primary"
              variant="outlined"
              shape="rounded"
              onChange={(_, number) => handlePageChange(number)}
            />
          </Box>
        </Grid>
      )}
    </>
  );
}
