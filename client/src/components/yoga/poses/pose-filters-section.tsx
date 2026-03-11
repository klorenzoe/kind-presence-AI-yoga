import {
  Accordion,
  AccordionSummary,
  Box,
  Grid,
  LinearProgress,
  Stack,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  CircularProgress,
  Button,
  Paper,
} from '@mui/material';
import SelectChips from '../../select-chips';
import { useEffect, useRef, useState, useCallback } from 'react';
import { PoseFilter } from '@/src/graphql/__generated__/graphql';
import { useQuery } from '@apollo/client/react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Mint from '../../icons/mint';
import { QUERY_CHAKRAS, QUERY_CATEGORIES, QUERY_DIFFICULTIES, QUERY_CONTRAINDICATIONS } from '@/src/graphql/requests';
import ClearFiltersButton from '../../buttons/clear-filters-btn';
import FilterListIcon from '@mui/icons-material/FilterList';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SendIcon from '@mui/icons-material/Send';
import LoginIcon from '@mui/icons-material/Login';
import { useAuth } from '@/src/contexts/auth-context';
import AuthModal from '@/src/components/auth/auth-modal';

export type PoseSearchMode = 'filters' | 'ai';

export interface AISearchInput {
  query: string;
  difficultyId?: string;
}

interface PoseFiltersProps {
  onChange: (filters: PoseFilter) => void;
  onAISearch?: (input: AISearchInput) => void;
  onModeChange?: (mode: PoseSearchMode) => void;
  isAISearching?: boolean;
  showAISearch?: boolean;
}

const cleanedFilters = {
  categories: [],
};

const AI_PROMPT_MAX_LENGTH = 200;

export default function PoseFiltersSection(props: Readonly<PoseFiltersProps>) {
  const { onChange, onAISearch, onModeChange, isAISearching = false, showAISearch = true } = props;
  const [searchMode, setSearchMode] = useState<PoseSearchMode>('filters');
  const [filters, setFilters] = useState<PoseFilter>(cleanedFilters);
  const [cleanFilters, setCleanFilters] = useState(false);
  const [aiPrompt, setAIPrompt] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const { data: difficulties, loading: loadingDifficulties } = useQuery(QUERY_DIFFICULTIES, { variables: {} });
  const { data: categories, loading: loadingCategories } = useQuery(QUERY_CATEGORIES);
  const { data: contraindications, loading: loadingContraindications } = useQuery(QUERY_CONTRAINDICATIONS);
  const { data: chakras, loading: loadingChakras } = useQuery(QUERY_CHAKRAS, { variables: {} });
  const isLoading = loadingDifficulties ?? loadingCategories ?? loadingContraindications ?? loadingChakras;

  // Keep ref updated with latest onChange
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const clearFilters = useCallback(() => {
    setCleanFilters(true);
    setAIPrompt('');
    setFilters(cleanedFilters);
    if (searchMode === 'filters') {
      onChangeRef.current?.(cleanedFilters);
    }
  }, [searchMode]);

  // Filter handlers - call onChange directly
  const handleDifficultyChange = (dif: string[]) => {
    setCleanFilters(false);
    const newFilters = { ...filters, difficultyId: dif[0] };
    setFilters(newFilters);
    onChangeRef.current?.(newFilters);
  };

  const handleCategoriesChange = (cat: string[]) => {
    setCleanFilters(false);
    const newFilters = { ...filters, categories: cat };
    setFilters(newFilters);
    onChangeRef.current?.(newFilters);
  };

  const handleContraindicationsChange = (c: string[]) => {
    setCleanFilters(false);
    const newFilters = { ...filters, not_contains_contraindications: c };
    setFilters(newFilters);
    onChangeRef.current?.(newFilters);
  };

  const handleChakrasChange = (chakras: string[]) => {
    setCleanFilters(false);
    const newFilters = { ...filters, chakras };
    setFilters(newFilters);
    onChangeRef.current?.(newFilters);
  };

  const handleModeChange = useCallback(
    (_: React.MouseEvent<HTMLElement>, newMode: PoseSearchMode | null) => {
      if (newMode !== null) {
        setSearchMode(newMode);
        onModeChange?.(newMode);
        setCleanFilters(true);
        setAIPrompt('');
        setFilters(cleanedFilters);
        if (newMode === 'filters') {
          onChangeRef.current?.(cleanedFilters);
        }
      }
    },
    [onModeChange]
  );

  const handleAIPromptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAIPrompt(e.target.value);
  };

  const handleAIPromptKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && aiPrompt.trim()) {
      e.preventDefault();
      triggerAISearch();
    }
  };

  const triggerAISearch = () => {
    if (aiPrompt.trim() && onAISearch) {
      onAISearch({
        query: aiPrompt.trim(),
      });
    }
  };

  return isLoading ? (
    <Stack sx={{ width: '100%', color: 'grey.500', padding: '50' }}>
      <LinearProgress color="success" />
    </Stack>
  ) : (
    <Accordion>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Mint />
          <Typography>Filters</Typography>
        </Box>
      </AccordionSummary>

      {/* Mode Toggle */}
      {showAISearch && (
        <Grid container sx={{ justifyContent: 'center', pb: 2 }}>
          <ToggleButtonGroup value={searchMode} exclusive onChange={handleModeChange} aria-label="search mode" size="small">
            <ToggleButton value="filters" aria-label="traditional filters">
              <Tooltip title="Traditional Filters">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FilterListIcon sx={{ fontSize: 18 }} />
                  <Typography variant="caption">Filters</Typography>
                </Box>
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="ai" aria-label="AI search">
              <Tooltip title="AI-powered Search (describe what you're looking for)">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <AutoAwesomeIcon sx={{ fontSize: 18 }} />
                  <Typography variant="caption">AI Search</Typography>
                </Box>
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
        </Grid>
      )}

      {/* Filters Mode */}
      {searchMode === 'filters' && (
        <Grid
          container
          sx={{
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Grid size={12} sx={{ display: 'flex', textAlign: 'center' }}>
            <Grid size={4} p={2}>
              <SelectChips
                label={'Difficulty'}
                onChange={handleDifficultyChange}
                optionsProps={difficulties?.poseDifficulties ?? []}
                clean={cleanFilters}
              />
            </Grid>
            <Grid size={4} p={2}>
              <SelectChips
                multi={true}
                label={'Categories'}
                onChange={handleCategoriesChange}
                optionsProps={categories?.poseCategories ?? []}
                clean={cleanFilters}
              />
            </Grid>
            <Grid size={4} p={2}>
              <SelectChips
                multi={true}
                label={'Not Contains Contraindications'}
                onChange={handleContraindicationsChange}
                optionsProps={contraindications?.contraindications ?? []}
                clean={cleanFilters}
              />
            </Grid>
            <Grid size={4} p={2}>
              <SelectChips
                multi={true}
                label={'Chakras'}
                onChange={handleChakrasChange}
                optionsProps={chakras?.chakras ?? []}
                clean={cleanFilters}
              />
            </Grid>
          </Grid>
        </Grid>
      )}

      {/* AI Search Mode */}
      {searchMode === 'ai' && (
        <Grid container sx={{ justifyContent: 'center', alignItems: 'center', px: 2, pb: 2 }}>
          <Grid size={12} sx={{ maxWidth: 800, mx: 'auto' }}>
            {isAuthenticated ? (
              <>
                <TextField
                  fullWidth
                  placeholder="Describe the pose you're looking for... (e.g., 'a hip opener for beginners')"
                  value={aiPrompt}
                  onChange={handleAIPromptChange}
                  onKeyDown={handleAIPromptKeyDown}
                  disabled={isAISearching}
                  autoComplete="off"
                  multiline
                  minRows={2}
                  maxRows={4}
                  slotProps={{
                    htmlInput: {
                      maxLength: AI_PROMPT_MAX_LENGTH,
                    },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}>
                          <AutoAwesomeIcon sx={{ color: 'primary.main' }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end" sx={{ alignSelf: 'flex-end', mb: 1.5 }}>
                          <IconButton onClick={triggerAISearch} disabled={!aiPrompt.trim() || isAISearching} color="primary" size="small">
                            {isAISearching ? <CircularProgress size={20} /> : <SendIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                    },
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mt: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    💡 Tip: Describe what you&apos;re looking for naturally.
                  </Typography>
                  <Typography variant="caption" color={aiPrompt.length >= AI_PROMPT_MAX_LENGTH ? 'error' : 'text.secondary'}>
                    {aiPrompt.length}/{AI_PROMPT_MAX_LENGTH}
                  </Typography>
                </Box>
              </>
            ) : (
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  mt: 2,
                  textAlign: 'center',
                  borderRadius: 3,
                  backgroundColor: 'rgba(74, 124, 89, 0.05)',
                }}
              >
                <AutoAwesomeIcon sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
                <Typography variant="subtitle1" gutterBottom>
                  AI Search
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                  Sign in to search poses using natural language powered by AI.
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<LoginIcon />}
                  onClick={() => setAuthModalOpen(true)}
                  sx={{
                    background: 'linear-gradient(135deg, #4a7c59 0%, #6b9b7a 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #3d6b4a 0%, #5a8a69 100%)',
                    },
                  }}
                >
                  Sign in to try AI Search
                </Button>
              </Paper>
            )}
          </Grid>
        </Grid>
      )}
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      <Grid container size={12} sx={{ justifyContent: 'flex-end' }} pr={2} pb={1}>
        <ClearFiltersButton onClear={clearFilters} />
      </Grid>
    </Accordion>
  );
}
