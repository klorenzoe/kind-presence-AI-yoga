'use client';

import LoadingGreenSpin from '@/src/components/spinners/loading-green-spin';
import RoutineCard, { RoutineCardData } from '@/src/components/yoga/routines/routine-card';
import RoutineFiltersSection, { SearchMode, AISearchInput } from '@/src/components/yoga/routines/routines-filters-section';
import { YogaRoutinesPageSize } from '@/src/constants/yoga.constants';
import { RoutineFilter } from '@/src/graphql/__generated__/types';
import {
  QUERY_ROUTINES,
  QUERY_SUGGEST_ROUTINES,
  SuggestRoutinesResponse,
  SuggestRoutinesVariables,
  RoutineSuggestion,
} from '@/src/graphql/requests';
import { useQuery, useLazyQuery } from '@apollo/client/react';
import { Alert, Box, Chip, Grid, Pagination, Typography } from '@mui/material';
import { useCallback, useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useAuth } from '@/src/contexts/auth-context';

function RoutinesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  // Get page and routine id from URL
  const urlPage = Number(searchParams.get('page')) || 1;
  const urlRoutineId = searchParams.get('id');

  const [searchMode, setSearchMode] = useState<SearchMode>('filters');

  const [filters, setFilters] = useState<RoutineFilter | undefined>(undefined);
  // Track if we need to override the URL page (e.g., when filters change)
  const [pageOverride, setPageOverride] = useState<number | null>(null);

  // Use page override if set, otherwise use URL page
  const page = pageOverride ?? urlPage;

  // Clear page override when URL changes to match
  useEffect(() => {
    if (pageOverride !== null && urlPage === pageOverride) {
      setPageOverride(null);
    }
  }, [urlPage, pageOverride]);

  // Compute query variables directly - no useEffect needed
  // Always include status: 'enabled' to only show enabled routines
  const queryArgs = useMemo(
    () => ({
      page: page,
      limit: YogaRoutinesPageSize,
      filter: { ...filters, status: 'enabled' },
    }),
    [page, filters]
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      setPageOverride(null); // Clear override when user clicks pagination
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', String(newPage));
      router.push(`/yoga/routines?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // Traditional filters query
  const {
    data: filtersData,
    loading: filtersLoading,
    error: filtersError,
  } = useQuery(QUERY_ROUTINES, {
    variables: queryArgs,
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
    skip: searchMode === 'ai',
  });

  // AI search query
  const [executeAISearch, { data: aiData, loading: aiLoading, error: aiError }] = useLazyQuery<
    SuggestRoutinesResponse,
    SuggestRoutinesVariables
  >(QUERY_SUGGEST_ROUTINES, {
    fetchPolicy: 'network-only',
  });

  // Handle direct link to routine via ?id= query param - redirect to view page
  useEffect(() => {
    if (urlRoutineId) {
      router.replace(`/yoga/routines/view?id=${urlRoutineId}`);
    }
  }, [urlRoutineId, router]);

  const handleFiltersChange = useCallback(
    (newFilters: RoutineFilter) => {
      // Update filters state and reset to page 1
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
          },
        },
      });
    },
    [executeAISearch]
  );

  // Determine what to show based on mode
  const isFiltersMode = searchMode === 'filters';
  const loading = isFiltersMode ? filtersLoading : aiLoading;
  const error = isFiltersMode ? filtersError : aiError;
  const showError = Boolean(error && (isFiltersMode ? !filtersData?.routines : !aiData?.suggestRoutines));

  // Get routines based on mode (server-side filtering handles status: 'enabled')
  const routines = isFiltersMode ? (filtersData?.routines.items ?? []) : (aiData?.suggestRoutines.suggestions.map((s) => s.routine) ?? []);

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
      <Grid size={12} sx={{ display: 'flex', justifyContent: 'center', pt: 4, pb: 2 }}>
        <Typography
          variant="h2"
          gutterBottom
          color="primary.main"
          sx={{
            fontWeight: 300,
            letterSpacing: '-0.02em',
          }}
        >
          Yoga Routines
        </Typography>
      </Grid>

      {/* Filters */}
      <Grid size={12} p={1}>
        <RoutineFiltersSection
          onChange={handleFiltersChange}
          onAISearch={handleAISearch}
          onModeChange={handleModeChange}
          isAISearching={aiLoading}
          showAISearch={true}
        />
      </Grid>

      {/* AI Search Message */}
      {isAuthenticated && !isFiltersMode && aiMessage && (
        <Grid size={12} p={1}>
          <Alert severity="info" icon={<AutoAwesomeIcon />} sx={{ borderRadius: 2 }}>
            {aiMessage}
          </Alert>
        </Grid>
      )}

      {/* Content Area */}
      <RoutinesContent
        showError={showError}
        loading={loading}
        isFiltersMode={isFiltersMode}
        aiSuggestions={aiSuggestions}
        routines={routines}
        aiMessage={aiMessage}
        filtersData={filtersData}
        page={page}
        handlePageChange={handlePageChange}
      />
    </Grid>
  );
}

// Extracted component to reduce cognitive complexity
interface RoutinesContentProps {
  showError: boolean;
  loading: boolean;
  isFiltersMode: boolean;
  aiSuggestions: RoutineSuggestion[];
  routines: RoutineCardData[];
  aiMessage?: string | null;
  filtersData?: { routines: { totalPages: number } };
  page: number;
  handlePageChange: (page: number) => void;
}

function RoutinesContent({
  showError,
  loading,
  isFiltersMode,
  aiSuggestions,
  routines,
  aiMessage,
  filtersData,
  page,
  handlePageChange,
}: Readonly<RoutinesContentProps>) {
  if (showError) {
    return <Typography>Something went wrong...</Typography>;
  }

  if (loading) {
    return <LoadingGreenSpin />;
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
          ? routines.map((rtn) => <RoutineCard key={rtn.id} routine={rtn} columnsPerCard={3} />)
          : aiSuggestions.map((suggestion) => (
              <Grid key={suggestion.routineId} size={3} p={1} sx={{ position: 'relative', display: 'flex' }}>
                <RoutineCard routine={suggestion.routine} columnsPerCard={12} />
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

      {/* No results message */}
      {routines.length === 0 && !aiMessage && (
        <Grid size={12} p={2}>
          <Typography variant="body1" color="text.secondary" textAlign="center">
            {isFiltersMode ? 'No routines found matching your filters.' : 'Enter a search prompt to find routines using AI.'}
          </Typography>
        </Grid>
      )}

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
              count={filtersData?.routines.totalPages ?? 0}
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

export default function Routines() {
  return (
    <Suspense fallback={<LoadingGreenSpin />}>
      <RoutinesPage />
    </Suspense>
  );
}
