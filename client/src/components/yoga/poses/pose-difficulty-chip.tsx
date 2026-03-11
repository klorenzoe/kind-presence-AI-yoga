import { useGetDifficulties } from '@/src/hooks/yoga/usePoses';
import { Chip } from '@mui/material';
import { useMemo } from 'react';

interface PoseDifficultyChipProps {
  difficultyId: string;
}

export function PoseDifficultyChip(props: PoseDifficultyChipProps) {
  const { difficultyId } = props;

  const { data: difficulties = [] } = useGetDifficulties();
  const difficulty = useMemo(() => {
    return difficulties.find((x) => x.id === difficultyId);
  }, [difficulties, difficultyId]);

  return difficulty ? (
    <Chip
      label={difficulty.displayName}
      color="primary"
      sx={{
        backgroundColor: difficulty.color || 'grey',
        color: 'white',
      }}
    />
  ) : (
    <></>
  );
}
