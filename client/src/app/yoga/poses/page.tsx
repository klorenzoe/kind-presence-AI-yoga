'use client';

import LoadingGreenSpin from '@/src/components/spinners/loading-green-spin';
import { YogaPosesPageSize } from '@/src/constants/yoga.constants';
import { PoseFilter } from '@/src/graphql/__generated__/types';
import { Alert, Box, Card, CardActionArea, CardContent, CardMedia, Chip, Grid, Pagination, Typography } from '@mui/material';
import { useQuery, useLazyQuery } from '@apollo/client/react';
import { useCallback, useEffect, useMemo, useState, Suspense } from 'react';
import { ColoredChip } from '@/src/components/colored-chip';
import PoseFiltersSection, { PoseSearchMode, AISearchInput } from '@/src/components/yoga/poses/pose-filters-section';
import PoseDetailModal from '@/src/components/yoga/poses/pose-detail-modal';
import { QUERY_POSES, QUERY_SUGGEST_POSES, SuggestPosesResponse, SuggestPosesVariables } from '@/src/graphql/requests';
import { useSearchParams, useRouter } from 'next/navigation';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

function PosesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Get page from URL
  const urlPage = Number(searchParams.get('page')) || 1;

  const [searchMode, setSearchMode] = useState<PoseSearchMode>('filters');
  const [filters, setFilters] = useState<PoseFilter | undefined>(undefined);
  // Track if we need to override the URL page (e.g., when filters change)
  const [pageOverride, setPageOverride] = useState<number | null>(null);
  // Pose detail modal state
  const [selectedPoseSlug, setSelectedPoseSlug] = useState<string | null>(null);

  // Use page override if set, otherwise use URL page
  const page = pageOverride ?? urlPage;

  // Clear page override when URL changes to match
  useEffect(() => {
    if (pageOverride !== null && urlPage === pageOverride) {
      setPageOverride(null);
    }
  }, [urlPage, pageOverride]);

  // Compute query variables directly - no useEffect needed
  const queryArgs = useMemo(
    () => ({
      pagination: {
        limit: YogaPosesPageSize,
        page: page,
      },
      filter: filters,
    }),
    [page, filters]
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      setPageOverride(null); // Clear override when user clicks pagination
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', String(newPage));
      router.push(`/yoga/poses?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // Traditional filters query
  const { data, loading, error } = useQuery(QUERY_POSES, {
    variables: queryArgs,
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
    skip: searchMode === 'ai',
  });

  // AI search query
  const [executeAISearch, { data: aiData, loading: aiLoading, error: aiError }] = useLazyQuery<SuggestPosesResponse, SuggestPosesVariables>(
    QUERY_SUGGEST_POSES,
    {
      fetchPolicy: 'network-only',
    }
  );

  const handleFiltersChange = useCallback(
    (newFilters: PoseFilter) => {
      // Only reset to page 1 if filters actually changed
      setFilters(newFilters);
      // Only override page if we're not already on page 1
      if (page !== 1) {
        setPageOverride(1);
      }
    },
    [page]
  );

  const handleModeChange = useCallback((mode: PoseSearchMode) => {
    setSearchMode(mode);
  }, []);

  const handleAISearch = useCallback(
    (input: AISearchInput) => {
      executeAISearch({
        variables: {
          input: {
            query: input.query,
            difficultyId: input.difficultyId,
            limit: 20,
          },
        },
      });
    },
    [executeAISearch]
  );

  // Determine what to show based on mode
  const isFiltersMode = searchMode === 'filters';
  const isLoading = isFiltersMode ? loading : aiLoading;
  const hasError = isFiltersMode ? error : aiError;
  const showError = Boolean(hasError && (isFiltersMode ? !data?.poses : !aiData?.suggestPoses));

  // Get poses based on mode
  const poses = isFiltersMode ? (data?.poses.items ?? []) : (aiData?.suggestPoses.suggestions.map((s) => s.pose) ?? []);
  const aiSuggestions = aiData?.suggestPoses.suggestions ?? [];

  return (
    <>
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
          Yoga Poses
        </Typography>
      </Grid>
      <PoseFiltersSection
        onChange={handleFiltersChange}
        onAISearch={handleAISearch}
        onModeChange={handleModeChange}
        isAISearching={aiLoading}
        showAISearch={true}
      />

      {/* AI Search empty state */}
      {!isFiltersMode && !aiLoading && aiSuggestions.length === 0 && !aiError && (
        <Grid size={12} p={2}>
          <Typography variant="body1" color="text.secondary" textAlign="center">
            Enter a search prompt to find poses using AI.
          </Typography>
        </Grid>
      )}

      {/* AI Search results indicator */}
      {!isFiltersMode && aiSuggestions.length > 0 && (
        <Grid size={12} p={1}>
          <Alert severity="info" icon={<AutoAwesomeIcon />} sx={{ borderRadius: 2 }}>
            Found {aiSuggestions.length} pose{aiSuggestions.length === 1 ? '' : 's'} matching your search
          </Alert>
        </Grid>
      )}

      {showError && <Typography>Something went wrong...</Typography>}
      {!showError && isLoading && <LoadingGreenSpin />}
      {!showError && !isLoading && (
        <Grid
          container
          sx={{
            justifyContent: 'center',
            alignItems: 'stretch',
            px: 2,
          }}
        >
          {isFiltersMode
            ? poses.map((pose) => (
                <Grid key={`card-${pose.slug}`} size={{ xs: 12, sm: 6, md: 4 }} p={2} sx={{ display: 'flex' }}>
                  <Card
                    sx={{
                      maxWidth: 600,
                      borderRadius: 4,
                      display: 'flex',
                      height: '100%',
                      width: '100%',
                      transition: 'all 0.3s ease',
                      border: '1px solid rgba(74, 124, 89, 0.25)',
                      backgroundColor: '#c8d5c8',
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 32px rgba(74, 124, 89, 0.3)',
                        backgroundColor: '#bccabc',
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => setSelectedPoseSlug(pose.slug ?? null)}
                      sx={{
                        display: 'flex',
                        alignItems: 'stretch',
                        flex: 1,
                      }}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                          width: 180,
                          minHeight: 280,
                          flexShrink: 0,
                          backgroundColor: '#d5e0d5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                        }}
                      >
                        <CardMedia
                          component="img"
                          image={pose.images[0]?.imageUrl}
                          alt={pose.englishName ?? 'pose image'}
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            padding: 1,
                          }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <CardContent sx={{ flex: 1 }}>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'English Name'}
                            </Typography>
                          </Grid>
                          <Grid size={12} pb={1}>
                            <Typography variant="body2">{pose.englishName}</Typography>
                          </Grid>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'Spanish Name'}
                            </Typography>
                          </Grid>
                          <Grid size={12} pb={1}>
                            <Typography variant="body2">{pose.spanishName}</Typography>
                          </Grid>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'Sanskrit Name'}
                            </Typography>
                          </Grid>
                          <Grid size={12} pb={1}>
                            <Typography variant="body2"> {pose.sanskritUtf8 ?? '-'}</Typography>
                          </Grid>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'Difficulty'}
                            </Typography>
                          </Grid>
                          <Grid size={12} pb={1}>
                            {pose.difficulty ? (
                              <ColoredChip
                                color={pose.difficulty.color}
                                icon={pose.difficulty.icon}
                                displayName={pose.difficulty.displayName}
                              />
                            ) : (
                              <></>
                            )}
                          </Grid>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'Categories'}
                            </Typography>
                          </Grid>
                          <Grid size={12} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {pose.categories.map((cat, idx) => (
                              <ColoredChip key={`${pose.slug}-cat${idx}`} color={cat.color} icon={cat.icon} displayName={cat.displayName} />
                            ))}
                          </Grid>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'Chakras'}
                            </Typography>
                          </Grid>
                          <Grid size={12} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {pose.chakras.map((c, idx) => (
                              <ColoredChip key={`${pose.slug}-chakras${idx}`} color={c.color} displayName={c.displayName} />
                            ))}
                          </Grid>
                        </CardContent>
                      </Box>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))
            : aiSuggestions.map((suggestion) => (
                <Grid
                  key={`card-${suggestion.pose.slug}`}
                  size={{ xs: 12, sm: 6, md: 4 }}
                  p={2}
                  sx={{ display: 'flex', position: 'relative' }}
                >
                  <Card
                    sx={{
                      maxWidth: 600,
                      borderRadius: 4,
                      display: 'flex',
                      height: '100%',
                      width: '100%',
                      transition: 'all 0.3s ease',
                      border: '1px solid rgba(74, 124, 89, 0.25)',
                      backgroundColor: '#c8d5c8',
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 32px rgba(74, 124, 89, 0.3)',
                        backgroundColor: '#bccabc',
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => setSelectedPoseSlug(suggestion.pose.slug ?? null)}
                      sx={{
                        display: 'flex',
                        alignItems: 'stretch',
                        flex: 1,
                      }}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                          width: 180,
                          minHeight: 280,
                          flexShrink: 0,
                          backgroundColor: '#d5e0d5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                        }}
                      >
                        <CardMedia
                          component="img"
                          image={suggestion.pose.images[0]?.imageUrl}
                          alt={suggestion.pose.englishName ?? 'pose image'}
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            padding: 1,
                          }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <CardContent sx={{ flex: 1 }}>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'English Name'}
                            </Typography>
                          </Grid>
                          <Grid size={12} pb={1}>
                            <Typography variant="body2">{suggestion.pose.englishName}</Typography>
                          </Grid>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'Difficulty'}
                            </Typography>
                          </Grid>
                          <Grid size={12} pb={1}>
                            {suggestion.pose.difficulty ? (
                              <ColoredChip color={suggestion.pose.difficulty.color} displayName={suggestion.pose.difficulty.displayName} />
                            ) : (
                              <></>
                            )}
                          </Grid>
                          <Grid size={12}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                              {'Categories'}
                            </Typography>
                          </Grid>
                          <Grid size={12} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {suggestion.pose.categories.map((cat, idx) => (
                              <ColoredChip key={`${suggestion.pose.slug}-cat${idx}`} color={cat.color} displayName={cat.displayName} />
                            ))}
                          </Grid>
                        </CardContent>
                      </Box>
                    </CardActionArea>
                  </Card>
                  <Chip
                    icon={<AutoAwesomeIcon sx={{ fontSize: 14 }} />}
                    label={`${Math.round(suggestion.similarity * 100)}% match`}
                    size="small"
                    color="primary"
                    sx={{
                      position: 'absolute',
                      top: 24,
                      right: 24,
                      fontSize: '0.7rem',
                    }}
                  />
                </Grid>
              ))}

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
                  count={data?.poses.totalPages ?? 0}
                  page={page}
                  color="primary"
                  variant="outlined"
                  shape="rounded"
                  onChange={(_, number) => handlePageChange(number)}
                />
              </Box>
            </Grid>
          )}
        </Grid>
      )}

      {/* Pose Detail Modal */}
      <PoseDetailModal slug={selectedPoseSlug} open={!!selectedPoseSlug} onClose={() => setSelectedPoseSlug(null)} />
    </>
  );
}

export default function Poses() {
  return (
    <Suspense fallback={<LoadingGreenSpin />}>
      <PosesPage />
    </Suspense>
  );
}
