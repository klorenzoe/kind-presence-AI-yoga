'use client';

import * as React from 'react';
import { Box, Grid, TextField, MenuItem, Chip, Autocomplete, InputAdornment, Typography, FormHelperText } from '@mui/material';
import EmojiPickerField from '@/src/components/pickers/emogi-picker-field';
import { RoutineDifficulties } from '@/src/constants/yoga.constants';
import ColoredChipList from '@/src/components/colored-chip-list';

export type RoutineFormValues = {
  name: string;
  description?: string | null;
  cardColor?: string | null;
  tags: string[];
  level?: string | null;
  emojis?: string | null;
};

type Props = {
  value: RoutineFormValues;
  onChange: (next: RoutineFormValues) => void;
  tagOptions?: string[];
  disabled?: boolean;
  showHints?: boolean;
};

export default function RoutineStepOneForm({
  value,
  onChange,
  tagOptions = ['Morning', 'Hips', 'Backbend', 'Balance', 'Restorative', 'Standing', 'Seated'],
  disabled = false,
  showHints = true,
}: Props) {
  const { name, description, cardColor, tags, level, emojis } = value;

  const nameError = !name?.trim();
  const colorError = !!cardColor && !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(cardColor);
  const levelError = !level?.trim();

  const set = <K extends keyof RoutineFormValues>(k: K, v: RoutineFormValues[K]) => onChange({ ...value, [k]: v });

  return (
    <Box sx={{ p: 1 }}>
      <Grid container spacing={2}>
        {/* Name */}
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Name"
            value={name}
            onChange={(e) => set('name', e.target.value)}
            required
            fullWidth
            disabled={disabled}
            error={showHints && nameError}
            helperText={showHints && nameError ? 'Name is required' : ' '}
          />
        </Grid>

        {/* Emoji */}
        <Grid size={{ xs: 12, md: 6 }}>
          <EmojiPickerField
            label="Emojis"
            placeholder="Choose emojis that represent your routine"
            value={emojis ?? ''}
            onChange={(e) => set('emojis', e)}
          />
        </Grid>

        {/* Level */}
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            select
            label="Level"
            value={level ?? ''}
            onChange={(e) => set('level', e.target.value || null)}
            fullWidth
            disabled={disabled}
            required
            error={showHints && levelError}
            helperText={showHints && levelError ? 'Level is required' : ' '}
          >
            <MenuItem value="">(None)</MenuItem>
            {RoutineDifficulties.map((l) => (
              <MenuItem key={l.id} value={l.id}>
                {l.displayName}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Description */}
        <Grid size={12}>
          <TextField
            label="Description"
            value={description ?? ''}
            onChange={(e) => set('description', e.target.value)}
            multiline
            minRows={1}
            maxRows={1}
            inputProps={{ maxLength: 170 }}
            helperText={`Optional — describe the routine intention - ${description?.length ?? 0}/${300}`}
            fullWidth
            disabled={disabled}
          />
        </Grid>

        {/* Card color */}
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Card color"
            value={cardColor ?? ''}
            onChange={(e) => set('cardColor', e.target.value || null)}
            placeholder="#EAC9D1"
            fullWidth
            disabled={disabled}
            error={showHints && colorError}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Box
                    sx={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      border: '1px solid rgba(0,0,0,0.1)',
                      background: cardColor || '#eee',
                    }}
                  />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <input
                    type="color"
                    value={cardColor ?? '#ffffff'}
                    onChange={(e) => set('cardColor', e.target.value)}
                    disabled={disabled}
                    style={{ width: 28, height: 28, border: 'none', background: 'transparent', padding: 0, cursor: 'pointer' }}
                  />
                </InputAdornment>
              ),
            }}
            helperText={showHints && colorError ? 'Use a valid HEX (e.g., #EAC9D1)' : 'Optional — HEX color for card background'}
          />
        </Grid>

        {/* Tags */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Autocomplete
            multiple
            options={tagOptions}
            value={tags}
            onChange={(_, newValue) => set('tags', newValue)}
            freeSolo
            disabled={disabled}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  variant="filled"
                  color="success"
                  label={option}
                  {...getTagProps({ index })}
                  key={option + index}
                  sx={{ borderRadius: 999 }}
                />
              ))
            }
            renderInput={(params) => <TextField {...params} label="Tags" placeholder="Add tag and press Enter" autoComplete="off" />}
          />
          <FormHelperText>You can type new tags; press Enter to add</FormHelperText>
        </Grid>

        {/* Preview*/}
        <Grid size={12}>
          <Box
            sx={{
              mt: 1.5,
              p: 2,
              borderRadius: 2,
              border: '1px dashed rgba(0,0,0,0.12)',
              background: cardColor && /^#/.test(cardColor) ? `${cardColor}80` : 'transparent',
            }}
          >
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
              Preview
            </Typography>
            <Typography variant="h6" sx={{ mb: 0.5 }} noWrap>
              {emojis}
              {name || 'Untitled routine'}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 1,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {description || 'No description'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
              {level ? (
                <ColoredChipList
                  type="obj"
                  values={[
                    {
                      label: RoutineDifficulties.find((x) => x.id === level)?.displayName ?? level,
                      color: RoutineDifficulties.find((x) => x.id === level)?.color ?? 'grey',
                    },
                  ]}
                />
              ) : null}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', overflow: 'hidden', maxHeight: 52 }}>
              {tags.map((t) => (
                <Chip key={t} size="small" label={t} sx={{ borderRadius: 999 }} />
              ))}
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
