import { useGetCategories } from '@/src/hooks/yoga/usePoses';
import { Chip } from '@mui/material';
import { useMemo } from 'react';

interface PoseCategoryChipProps {
  categoryId: string;
}

export function PoseCategoryChip(props: PoseCategoryChipProps) {
  const { categoryId } = props;

  const { data: categories = [] } = useGetCategories();
  const category = useMemo(() => {
    return categories.find((x) => x.id === categoryId);
  }, [categories, categoryId]);

  return category ? (
    <Chip
      label={category.displayName}
      color="primary"
      sx={{
        backgroundColor: category.color || 'grey',
        color: 'white',
      }}
    />
  ) : (
    <></>
  );
}
