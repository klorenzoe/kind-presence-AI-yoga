'use client';

import HorizontalLinearStepper from '@/src/components/horizontal-linear-stepper';
import YogaIcon from '@/src/components/icons/yoga';
import YogaMatIcon from '@/src/components/icons/yoga-mat';
import LoadingGreenSpin from '@/src/components/spinners/loading-green-spin';
import RoutineStepOneForm, { RoutineFormValues } from '@/src/components/yoga/routines/creation/routine-step-one-form';
import RoutineStepTwoBuilder, { RoutinePoseDraft } from '@/src/components/yoga/routines/creation/routine-step-two-drag&drop';
import { MUTATION_EDIT_ROUTINE, QUERY_ROUTINE } from '@/src/graphql/requests';
import { delay } from '@/src/utils/yoga/utils-yoga';
import { useMutation, useQuery } from '@apollo/client/react';
import { Breadcrumbs, Grid, Link as MuiLink, Typography } from '@mui/material';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import RequireAuth from '@/src/components/auth/require-auth';
import Link from 'next/link';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

export default function EditRoutine() {
  return (
    <RequireAuth>
      <EditRoutineContent />
    </RequireAuth>
  );
}

function EditRoutineContent() {
  const router = useRouter();
  const params = useParams();
  const routineId = params.id as string;
  const [form, setForm] = useState<RoutineFormValues>({
    name: '',
    description: '',
    cardColor: '#EAC9D1',
    tags: [],
    level: '',
    emojis: '',
  });
  const [hydratedFor, setHydratedFor] = useState<string | null>(null);

  const { data, loading, error } = useQuery(QUERY_ROUTINE, {
    variables: {
      routineId,
    },
  });

  const [editRoutine] = useMutation(MUTATION_EDIT_ROUTINE, {
    onCompleted: (data) => {
      toast.success(`Routine “${data.editRoutine.name}” was edited`);
      delay(3).then(() => {
        router.push('/yoga/routines');
      });
    },
    onError: () => {
      toast.error(`There was a problem. Try again later.`);
      delay(3).then(() => {
        router.push('/yoga/routines');
      });
    },
  });

  const [items, setItems] = useState<RoutinePoseDraft[]>([]);
  const steps = [
    {
      title: 'Fill Information',
      component: <RoutineStepOneForm value={form} onChange={setForm} tagOptions={[]} />,
      stepIcon: <YogaIcon />,
      isValidStepFn: () => {
        return !!form.name; //name is required
      },
    },
    {
      title: 'Build Routine',
      component: <RoutineStepTwoBuilder value={items} onChange={setItems} />,
      stepIcon: <YogaMatIcon />,
      isValidStepFn: () => {
        return items.length > 0; //at least one pose per routine
      },
    },
  ];

  useEffect(() => {
    const r = data?.routine;
    if (!r) return;
    if (hydratedFor === routineId) return;

    setForm({
      name: r.name,
      description: r.description,
      cardColor: r.cardColor,
      tags: r.tags || [],
      level: r.level,
      emojis: r.emojis,
    });

    // Hydrate poses
    setItems(
      r.poses.map((p) => ({
        id: p.poseId,
        label: p.pose.englishName || '',
        slug: p.pose.slug || '',
        position: p.position,
        imageUrl: p.pose.images[0]?.imageUrl || '',
        timeSeconds: p.timeSeconds,
        notes: p.notes,
      }))
    );

    setHydratedFor(routineId);
  }, [data, routineId, hydratedFor]);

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
          level: form.level?.toLowerCase(),
          emojis: form.emojis,
          tags: form.tags,
        },
      },
    });
  };

  if (loading) {
    return <LoadingGreenSpin />;
  }

  if (error || !data?.routine) {
    return <Typography>Something went wrong...</Typography>;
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
          <Typography color="text.primary">{data.routine.name || 'Edit Routine'}</Typography>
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
        <HorizontalLinearStepper steps={steps} finishBtnLabel="Save" onSave={onSave} onSaveViewMessage="Editing..." />
      </Grid>
    </>
  );
}
