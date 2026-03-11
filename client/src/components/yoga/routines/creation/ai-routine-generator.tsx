'use client';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  TextField,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useState } from 'react';
import { RoutineDifficulties } from '@/src/constants/yoga.constants';
import { useQuery } from '@apollo/client/react';
import { QUERY_CONTRAINDICATIONS } from '@/src/graphql/requests/catalogs/query.contraindications';
import { Contraindication } from '@/src/graphql/__generated__/types';

const AI_PROMPT_MAX_LENGTH = 200;
const MIN_POSES = 3;
const MAX_POSES = 15;
const DEFAULT_POSES = 8;

export interface AIGenerateInput {
  description: string;
  poseCount: number;
  level: string;
  avoidContraindications: string[];
}

interface AIRoutineGeneratorProps {
  onGenerate: (input: AIGenerateInput) => void;
  isGenerating?: boolean;
  disabled?: boolean;
}

export default function AIRoutineGenerator({ onGenerate, isGenerating = false, disabled = false }: Readonly<AIRoutineGeneratorProps>) {
  const [description, setDescription] = useState('');
  const [poseCount, setPoseCount] = useState(DEFAULT_POSES);
  const [level, setLevel] = useState('');
  const [avoidContraindications, setAvoidContraindications] = useState<string[]>([]);

  // Fetch contraindications for the picker
  const { data: contraindicationsData } = useQuery(QUERY_CONTRAINDICATIONS);
  const contraindications = contraindicationsData?.contraindications ?? [];

  const isValid = description.trim().length > 0 && level.trim().length > 0;

  const handleGenerate = () => {
    if (isValid) {
      onGenerate({
        description: description.trim(),
        poseCount,
        level,
        avoidContraindications,
      });
    }
  };

  return (
    <Accordion
      sx={{
        mb: 2,
        borderRadius: 2,
        '&:before': { display: 'none' },
        boxShadow: 2,
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)',
        position: 'relative',
      }}
    >
      {/* Loading overlay */}
      {isGenerating && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            borderRadius: 2,
          }}
        >
          <CircularProgress size={48} sx={{ color: 'primary.main' }} />
          <Typography variant="body1" sx={{ mt: 2, fontWeight: 500 }}>
            Generating your routine...
          </Typography>
        </Box>
      )}
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AutoAwesomeIcon sx={{ color: 'primary.main' }} />
          <Typography fontWeight={500}>Generate with AI</Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Describe what kind of routine you want, and our AI will generate one for you. This will replace any existing form data.
        </Typography>

        <Grid container spacing={2}>
          {/* Description prompt */}
          <Grid size={12}>
            <TextField
              fullWidth
              label="Describe your routine"
              placeholder="e.g., 'I have back pain but want a relaxing morning routine'"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={disabled || isGenerating}
              multiline
              minRows={2}
              maxRows={4}
              slotProps={{
                htmlInput: {
                  maxLength: AI_PROMPT_MAX_LENGTH,
                },
              }}
              helperText={
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Describe what you&apos;re looking for</span>
                  <span style={{ color: description.length >= AI_PROMPT_MAX_LENGTH ? 'red' : 'inherit' }}>
                    {description.length}/{AI_PROMPT_MAX_LENGTH}
                  </span>
                </Box>
              }
            />
          </Grid>

          {/* Level selector */}
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControl fullWidth required>
              <InputLabel>Level</InputLabel>
              <Select value={level} label="Level" onChange={(e) => setLevel(e.target.value)} disabled={disabled || isGenerating}>
                {RoutineDifficulties.map((l) => (
                  <MenuItem key={l.id} value={l.id}>
                    {l.displayName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Pose count slider */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Number of poses: <strong>{poseCount}</strong>
            </Typography>
            <Slider
              value={poseCount}
              onChange={(_, value) => {
                if (typeof value === 'number') {
                  setPoseCount(value);
                }
              }}
              min={MIN_POSES}
              max={MAX_POSES}
              step={1}
              marks={[
                { value: MIN_POSES, label: `${MIN_POSES}` },
                { value: MAX_POSES, label: `${MAX_POSES}` },
              ]}
              disabled={disabled || isGenerating}
              sx={{ mt: 1 }}
            />
          </Grid>

          {/* Contraindications to avoid */}
          <Grid size={12}>
            <Autocomplete
              multiple
              options={contraindications.map((c: Contraindication) => c.displayName)}
              value={avoidContraindications}
              onChange={(_, newValue) => setAvoidContraindications(newValue)}
              disabled={disabled || isGenerating}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Avoid contraindications"
                  placeholder="Select conditions to avoid"
                  helperText="Optional — the AI will exclude poses that could aggravate these conditions"
                  autoComplete="off"
                />
              )}
            />
          </Grid>

          {/* Generate button */}
          <Grid size={12}>
            <Button
              variant="contained"
              startIcon={isGenerating ? <CircularProgress size={18} color="inherit" /> : <AutoAwesomeIcon />}
              onClick={handleGenerate}
              disabled={!isValid || isGenerating || disabled}
              fullWidth
              sx={{
                py: 1.5,
                background: 'linear-gradient(135deg, #4a7c59 0%, #6b9b7a 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #3d6b4a 0%, #5a8a69 100%)',
                },
              }}
            >
              {isGenerating ? 'Generating...' : 'Generate Routine'}
            </Button>
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
}
