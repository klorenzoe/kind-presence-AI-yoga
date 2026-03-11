'use client';
import * as React from 'react';
import {
  Box,
  Grid,
  TextField,
  Autocomplete,
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Typography,
  Tooltip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';
import Image from 'next/image';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import NotesRoundedIcon from '@mui/icons-material/NotesRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import { useLazyQuery } from '@apollo/client/react';
import { PoseByEnNameResult, QUERY_POSES_BY_EN_NAME } from '@/src/graphql/requests/query.poseByEnglishName';
import { MaxPosesPerRoutine } from '@/src/constants/yoga.constants';
import { toast } from 'sonner';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ImageIcon from '@/src/components/icons/image';

type Option = { id: string; label: string; slug: string; images: string[] };

export type RoutinePoseDraft = {
  id: string; // poseId
  label: string;
  slug: string;
  position: number; // 1..N
  imageUrl: string;
  timeSeconds?: number | null;
  notes?: string | null;
};

type Props = {
  //options: PoseOption[];
  value: RoutinePoseDraft[];
  onChange: (next: RoutinePoseDraft[]) => void;
  disabled?: boolean;
};

const reorder = <T,>(list: T[], startIndex: number, endIndex: number) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

export default function RoutineStepTwoBuilder({ value, onChange, disabled = false }: Props) {
  const [inputValue, setInputValue] = React.useState('');
  const [selected, setSelected] = React.useState<Option | null>(null);
  const [debounced, setDebounced] = React.useState(inputValue);
  const [preview, setPreview] = React.useState<{ url: string; alt: string } | null>(null);

  const openPreview = (url: string, alt: string) => setPreview({ url, alt });
  const closePreview = () => setPreview(null);

  const [runSearch, { data, loading }] = useLazyQuery(QUERY_POSES_BY_EN_NAME, {
    fetchPolicy: 'cache-first',
  });

  const options: Option[] = React.useMemo(
    () =>
      (data?.poseByEnglishName ?? []).map((p: PoseByEnNameResult) => ({
        id: p.id,
        label: p.englishName ?? '-',
        slug: p.slug ?? '-',
        images: p.images.sort((a, b) => a.idx - b.idx).map((x) => x.imageUrl),
      })),
    [data]
  );

  React.useEffect(() => {
    const id = setTimeout(() => setDebounced(inputValue), 300);
    return () => clearTimeout(id);
  }, [inputValue]);

  React.useEffect(() => {
    if (debounced.trim().length >= 3) {
      runSearch({ variables: { search: debounced.trim(), limit: 25 } });
    }
  }, [debounced, runSearch]);

  const addPose = () => {
    if (!selected) return;
    if (value.length >= MaxPosesPerRoutine) {
      toast.error(`Max poses per routine reached. Limit: ${MaxPosesPerRoutine}`);
      return;
    }
    const next: RoutinePoseDraft[] = [
      ...value,
      {
        id: selected.id,
        position: value.length + 1,
        timeSeconds: undefined,
        notes: '',
        label: selected.label,
        slug: selected.slug,
        imageUrl: selected.images[0],
      },
    ];
    onChange(next);
    setSelected(null);
    setInputValue('');
  };

  const removeAt = (idx: number) => {
    const next = value.filter((_, i) => i !== idx).map((it, i) => ({ ...it, position: i + 1 }));
    onChange(next);
  };

  const updateAt = <K extends keyof RoutinePoseDraft>(idx: number, key: K, v: RoutinePoseDraft[K]) => {
    const next = value.map((it, i) => (i === idx ? { ...it, [key]: v } : it));
    onChange(next);
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = reorder(value, result.source.index, result.destination.index);
    const relabeled = items.map((it, i) => ({ ...it, position: i + 1 }));
    onChange(relabeled);
  };

  const labelOf = React.useCallback((id: string) => options.find((o) => o.id === id)?.label ?? id, [options]);

  return (
    <>
      <Box>
        <Grid container spacing={2} sx={{ mb: 2, alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Autocomplete
              options={options}
              loading={loading}
              value={selected}
              onChange={(_, v) => setSelected(v)}
              inputValue={inputValue}
              onInputChange={(_, v) => setInputValue(v)}
              isOptionEqualToValue={(a, b) => a.id === b?.id}
              getOptionLabel={(o) => o.label}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search pose"
                  placeholder="Type at least 3 chars…"
                  helperText="Showing up to 25 results"
                  autoComplete="off"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loading ? <CircularProgress color="inherit" size={18} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {option.images[0] ? (
                      <Image
                        src={option.images[0]}
                        alt={option.label}
                        width={36}
                        height={36}
                        style={{ borderRadius: 6, objectFit: 'cover' }}
                      />
                    ) : (
                      <Box sx={{ width: 36, height: 36, borderRadius: 6, bgcolor: 'action.selected' }} />
                    )}
                    <Typography variant="body2">{option.label}</Typography>
                  </Box>
                </li>
              )}
              sx={{ minWidth: 340 }}
              slotProps={{
                paper: {
                  sx: {
                    overflow: 'visible',
                    maxHeight: 'unset',
                  },
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }} sx={{ display: 'flex', justifyContent: { xs: 'stretch', md: 'flex-start' } }}>
            <Button
              onClick={addPose}
              startIcon={<AddRoundedIcon />}
              variant="contained"
              disableElevation
              disabled={disabled || !selected}
              sx={{ borderRadius: 999, minWidth: 140 }}
            >
              Add to routine
            </Button>
          </Grid>
        </Grid>

        {/* Drag & Drop list */}
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="routine-poses" direction="vertical">
            {(provided) => (
              <Grid container spacing={2} ref={provided.innerRef} {...provided.droppableProps}>
                {value.map((item, index) => (
                  <Grid key={`${item.id}-${index}`} size={12}>
                    <Draggable draggableId={`${item.id}-${index}`} index={index}>
                      {(prov, snapshot) => (
                        <Box ref={prov.innerRef} {...prov.draggableProps} style={prov.draggableProps.style} sx={{ width: '100%' }}>
                          <Card
                            sx={{
                              borderRadius: 3,
                              outline: snapshot.isDragging ? '2px solid rgba(16,185,129,.45)' : 'none',
                              transition: 'outline .15s ease',
                              width: '100%',
                            }}
                          >
                            <CardContent sx={{ p: 1.5, display: 'grid', gap: 1.25 }}>
                              {/* Header: handle | title | delete */}
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Box {...prov.dragHandleProps} sx={{ cursor: 'grab', color: 'text.secondary', mt: 0.25 }}>
                                  <DragIndicatorRoundedIcon />
                                </Box>

                                <Typography
                                  variant="subtitle1"
                                  sx={{ fontWeight: 700, flex: 1, minWidth: 0 }}
                                  noWrap
                                  title={labelOf(item.label)}
                                >
                                  {index + 1}. {labelOf(item.label)}
                                </Typography>

                                <Tooltip title="Remove">
                                  <span>
                                    <IconButton size="small" onClick={() => removeAt(index)} disabled={disabled}>
                                      <DeleteOutlineRoundedIcon />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              </Box>

                              {/* Body */}
                              <Box
                                sx={{
                                  display: 'grid',
                                  gridTemplateColumns: '82px 1fr',
                                  gap: 1, // 8px
                                  alignItems: 'start',
                                }}
                              >
                                {/* Button Image */}
                                <Tooltip title="Preview image">
                                  <span>
                                    <IconButton
                                      size="small"
                                      onClick={() => openPreview(item.imageUrl, labelOf(item.label))}
                                      disabled={disabled}
                                      sx={{
                                        borderRadius: 1.5,
                                        boxShadow: 1,
                                        bgcolor: '#f3f3f3',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        justifySelf: 'center',
                                      }}
                                      aria-label="Open pose image"
                                    >
                                      <ImageIcon />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                                <Box
                                  sx={{
                                    display: 'grid',
                                    gap: 1,
                                    gridTemplateColumns: { xs: '1fr', sm: '220px 1fr' }, // xs: apilado, sm+: lado a lado
                                    alignItems: 'start',
                                  }}
                                >
                                  <TextField
                                    type="number"
                                    label="Time (sec)"
                                    value={item.timeSeconds ?? ''}
                                    onChange={(e) => {
                                      const val = e.target.value === '' ? null : Number(e.target.value);
                                      const clamped = val === null ? null : Math.min(300, Math.max(20, val));
                                      updateAt(index, 'timeSeconds', clamped);
                                    }}
                                    InputProps={{
                                      startAdornment: (
                                        <InputAdornment position="start">
                                          <AccessTimeRoundedIcon fontSize="small" />
                                        </InputAdornment>
                                      ),
                                    }}
                                    placeholder="20-300 sec"
                                    fullWidth
                                    disabled={disabled}
                                    inputProps={{ min: 20, max: 300 }}
                                    helperText="Min: 20s, Max: 300s (5 min)"
                                  />

                                  <TextField
                                    label="Notes"
                                    value={item.notes ?? ''}
                                    onChange={(e) => updateAt(index, 'notes', e.target.value)}
                                    multiline
                                    minRows={1}
                                    maxRows={1}
                                    placeholder="optional"
                                    fullWidth
                                    disabled={disabled}
                                    inputProps={{ maxLength: 200 }}
                                    helperText={`${item.notes?.length ?? 0}/${200}`}
                                    InputProps={{
                                      startAdornment: (
                                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                          <NotesRoundedIcon fontSize="small" />
                                        </InputAdornment>
                                      ),
                                    }}
                                    sx={{
                                      '& .MuiInputBase-root': { height: 56, alignItems: 'center' },
                                      '& textarea': { resize: 'none', padding: '16.5px 14px' },
                                    }}
                                  />
                                </Box>
                              </Box>
                            </CardContent>
                          </Card>
                        </Box>
                      )}
                    </Draggable>
                  </Grid>
                ))}
                {provided.placeholder}
              </Grid>
            )}
          </Droppable>
        </DragDropContext>
      </Box>
      <Dialog open={!!preview} onClose={closePreview} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {preview?.alt ?? 'Pose preview'}
          <IconButton onClick={closePreview} aria-label="Close">
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ display: 'flex', justifyContent: 'center' }}>
          {preview && (
            <Box
              component="img"
              src={preview.url}
              alt={preview.alt}
              sx={{
                maxWidth: '100%',
                maxHeight: '75vh',
                objectFit: 'contain',
                borderRadius: 1.5,
                display: 'block',
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
