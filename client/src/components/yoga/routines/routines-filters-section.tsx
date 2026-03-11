import {
  Accordion,
  AccordionSummary,
  Box,
  Grid,
  TextField,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  InputAdornment,
  IconButton,
  Tooltip,
  CircularProgress,
  Button,
  Paper,
} from '@mui/material';
import SelectChips from '../../select-chips';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '@/src/contexts/auth-context';
import AuthModal from '@/src/components/auth/auth-modal';
import LoginIcon from '@mui/icons-material/Login';
import { RoutineFilter } from '@/src/graphql/__generated__/types';
import TagsInput from '../../tags-input';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Mint from '../../icons/mint';
import ClearFiltersButton from '../../buttons/clear-filters-btn';
import { RoutineDifficulties } from '@/src/constants/yoga.constants';
import SearchIcon from '@mui/icons-material/Search';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import FilterListIcon from '@mui/icons-material/FilterList';
import SendIcon from '@mui/icons-material/Send';

export type SearchMode = 'filters' | 'ai';

export interface AISearchInput {
  query: string;
  level?: string;
  tagsAny?: string[];
}

interface RoutineFiltersProps {
  onChange: (filters: RoutineFilter) => void;
  onAISearch?: (input: AISearchInput) => void;
  onModeChange?: (mode: SearchMode) => void;
  isAISearching?: boolean;
  showAISearch?: boolean;
}

const cleanedFilters: RoutineFilter = {};
const AI_PROMPT_MAX_LENGTH = 200;

export default function RoutineFiltersSection(props: Readonly<RoutineFiltersProps>) {
  const { onChange, onAISearch, onModeChange, isAISearching = false, showAISearch = true } = props;
  const [searchMode, setSearchMode] = useState<SearchMode>('filters');
  const [filters, setFilters] = useState<RoutineFilter>(cleanedFilters);
  const [tags, setTags] = useState<string[]>([]);
  const [searchText, setSearchText] = useState('');
  const [aiPrompt, setAIPrompt] = useState('');
  const [cleanFilters, setCleanFilters] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  // Keep ref updated with latest onChange
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const clearFilters = useCallback(() => {
    setCleanFilters(true);
    setTags([]);
    setSearchText('');
    setAIPrompt('');
    setFilters(cleanedFilters);
    if (searchMode === 'filters') {
      onChangeRef.current?.(cleanedFilters);
    }
  }, [searchMode]);

  const handleModeChange = useCallback(
    (_: React.MouseEvent<HTMLElement>, newMode: SearchMode | null) => {
      if (newMode !== null) {
        setSearchMode(newMode);
        onModeChange?.(newMode);
        // Clear all filters/search when switching modes
        setCleanFilters(true);
        setTags([]);
        setSearchText('');
        setAIPrompt('');
        setFilters(cleanedFilters);
        if (newMode === 'filters') {
          onChangeRef.current?.(cleanedFilters);
        }
      }
    },
    [onModeChange]
  );

  const handleLevelChange = (selected: string[]) => {
    setCleanFilters(false);
    const newFilters = { ...filters, level: selected[0] || undefined };
    setFilters(newFilters);
    onChangeRef.current?.(newFilters);
  };

  const handleTagsChange = (newTags: string[]) => {
    setCleanFilters(false);
    setTags(newTags);
    const newFilters = {
      ...filters,
      tagsAny: newTags.length > 0 ? newTags : undefined,
    };
    setFilters(newFilters);
    onChangeRef.current?.(newFilters);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchText(value);
    setCleanFilters(false);

    // Debounce the filter update
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      const newFilters = {
        ...filters,
        name: value.trim() || undefined,
      };
      setFilters(newFilters);
      onChangeRef.current?.(newFilters);
    }, 300);
  };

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

  return (
    <Accordion defaultExpanded>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Mint />
          <Typography>Filters</Typography>
        </Box>
      </AccordionSummary>

      {/* Mode Toggle - Only show AI option when user is logged in */}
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
              <TextField
                fullWidth
                placeholder="Search by name..."
                value={searchText}
                onChange={handleSearchChange}
                autoComplete="off"
                slotProps={{
                  input: {
                    startAdornment: <SearchIcon sx={{ color: 'action.active', mr: 1 }} />,
                  },
                }}
              />
            </Grid>
            <Grid size={4} p={2}>
              <SelectChips label={'Level'} onChange={handleLevelChange} optionsProps={RoutineDifficulties} clean={cleanFilters} />
            </Grid>
            <Grid size={4} p={2}>
              <TagsInput
                key={`routine-tags-filter`}
                value={cleanFilters ? [] : tags}
                maxTags={10}
                placeholder="Filter by tags..."
                onChange={handleTagsChange}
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
                  placeholder="Describe the routine you're looking for... (e.g., 'morning yoga routine for beginners')"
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
                  Sign in to search your routines using natural language powered by AI.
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
