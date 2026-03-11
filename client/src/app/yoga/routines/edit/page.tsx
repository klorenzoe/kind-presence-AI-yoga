'use client';

import HorizontalLinearStepper from '@/src/components/horizontal-linear-stepper';
import YogaIcon from '@/src/components/icons/yoga';
import YogaMatIcon from '@/src/components/icons/yoga-mat';
import RoutineStepOneForm, { RoutineFormValues } from '@/src/components/yoga/routines/creation/routine-step-one-form';
import RoutineStepTwoBuilder, { RoutinePoseDraft } from '@/src/components/yoga/routines/creation/routine-step-two-drag&drop';
import { MUTATION_EDIT_ROUTINE } from '@/src/graphql/requests/mutation.editRoutine';
import { QUERY_ROUTINE } from '@/src/graphql/requests/query.routine';
import { delay } from '@/src/utils/yoga/utils-yoga';
import { useMutation, useQuery } from '@apollo/client/react';
import { Breadcrumbs, CircularProgress, Grid, Link as MuiLink, Typography } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, Suspense, useEffect } from 'react';
import { toast } from 'sonner';
import RequireAuth from '@/src/components/auth/require-auth';
import Link from 'next/link';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

export default function EditRoutinePage() {
  return (
    <RequireAuth>
      <Suspense
        fallback={
          <Grid container sx={{ justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
            <CircularProgress color="primary" />
          </Grid>
        }
      >
        <EditRoutineContent />
      </Suspense>
    </RequireAuth>
  );
}

function EditRoutineContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routineId = searchParams.get('id');

  const [form, setForm] = useState<RoutineFormValues>({
    name: '',
    description: '',
    cardColor: '#EAC9D1',
    tags: [],
    level: '',
    emojis: '',
  });
  const [items, setItems] = useState<RoutinePoseDraft[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  // Mark as mounted after first render (client-side)
  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Fetch existing routine
  const {
    loading: loadingRoutine,
    error: routineError,
    data: routineData,
  } = useQuery(QUERY_ROUTINE, {
    variables: { routineId: routineId },
    skip: !routineId,
  });

  // Handle routine data when it loads
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = routineData as any;
    if (data?.routine) {
      const routine = data.routine;
      setForm({
        name: routine.name || '',
        description: routine.description || '',
        cardColor: routine.cardColor || '#EAC9D1',
        tags: routine.tags || [],
        level: routine.level || '',
        emojis: routine.emojis || '',
      });
      const poses: RoutinePoseDraft[] = (routine.poses || []).map(
        (p: {
          pose: { id: string; englishName?: string; slug?: string; images?: { imageUrl: string }[] };
          position: number;
          timeSeconds?: number;
          notes?: string;
        }) => ({
          id: p.pose.id,
          label: p.pose.englishName || 'Unknown Pose',
          slug: p.pose.slug || '',
          position: p.position,
          imageUrl: p.pose.images?.[0]?.imageUrl || '',
          timeSeconds: p.timeSeconds,
          notes: p.notes,
        })
      );
      setItems(poses);
      setIsInitialized(true);
    }
  }, [routineData]);

  const steps = [
    {
      title: 'Fill Information',
      component: <RoutineStepOneForm value={form} onChange={setForm} tagOptions={[]} disabled={false} />,
      stepIcon: <YogaIcon />,
      isValidStepFn: () => {
        return !!form.name || !form.level;
      },
    },
    {
      title: 'Build Routine',
      component: <RoutineStepTwoBuilder value={items} onChange={setItems} disabled={false} />,
      stepIcon: <YogaMatIcon />,
      isValidStepFn: () => {
        return items.length > 0;
      },
    },
  ];

  const [editRoutine] = useMutation(MUTATION_EDIT_ROUTINE, {
    onCompleted: (data) => {
      toast.success(`Routine "${(data as { editRoutine: { name: string } }).editRoutine.name}" updated`);
      delay(3).then(() => {
        router.push('/yoga/my-routines');
      });
    },
    onError: () => {
      toast.error(`There was a problem. Try again later.`);
      delay(3).then(() => {
        router.push('/yoga/my-routines');
      });
    },
  });

  const onSave = () => {
    editRoutine({
      variables: {
        input: {
          id: routineId,
          name: form.name,
          poses: items.map((x) => ({
            poseId: x.id,
            position: x.position,
            notes: x.notes,
            timeSeconds: x.timeSeconds,
          })),
          cardColor: form.cardColor,
          description: form.description,
          level: form.level,
          emojis: form.emojis,
          tags: form.tags,
        },
      },
    });
  };

  // Handle missing routineId
  if (hasMounted && !routineId) {
    return (
      <Grid container sx={{ justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Typography color="error">No routine ID provided</Typography>
      </Grid>
    );
  }

  // Handle error
  if (routineError) {
    return (
      <Grid container sx={{ justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Typography color="error">Failed to load routine: {routineError.message}</Typography>
      </Grid>
    );
  }

  // Show loading state while fetching routine data
  if (!hasMounted || loadingRoutine || !isInitialized) {
    return (
      <Grid container sx={{ justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress color="primary" />
      </Grid>
    );
  }

  return (
    <>
      {/* Breadcrumbs */}
      <Grid size={12} sx={{ pl: 10, pt: 2 }}>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <MuiLink
            component={Link}
            href="/yoga/my-routines"
            underline="hover"
            color="inherit"
            sx={{ '&:hover': { color: 'primary.main' } }}
          >
            My Routines
          </MuiLink>
          <Typography color="text.primary">Edit Routine</Typography>
        </Breadcrumbs>
      </Grid>

      <Grid size={12} sx={{ display: 'flex', justifyContent: 'center', pt: 2, pb: 2 }}>
        <Typography
          variant="h2"
          gutterBottom
          color="primary.main"
          sx={{
            fontWeight: 300,
            letterSpacing: '-0.02em',
          }}
        >
          Edit Routine
        </Typography>
      </Grid>
      <Grid size={12} pt={2} pl={10} pr={10}>
        <HorizontalLinearStepper steps={steps} finishBtnLabel="Save" onSave={onSave} onSaveViewMessage="Updating..." />
      </Grid>
    </>
  );
}
