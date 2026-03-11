'use client';

import HorizontalLinearStepper from '@/src/components/horizontal-linear-stepper';
import YogaIcon from '@/src/components/icons/yoga';
import YogaMatIcon from '@/src/components/icons/yoga-mat';
import RoutineStepOneForm, { RoutineFormValues } from '@/src/components/yoga/routines/creation/routine-step-one-form';
import RoutineStepTwoBuilder, { RoutinePoseDraft } from '@/src/components/yoga/routines/creation/routine-step-two-drag&drop';
import AIRoutineGenerator, { AIGenerateInput } from '@/src/components/yoga/routines/creation/ai-routine-generator';
import { MUTATION_CREATE_ROUTINE } from '@/src/graphql/requests/mutation.createRoute';
import { QUERY_GENERATE_ROUTINE, GenerateRoutineResponse, GenerateRoutineVariables } from '@/src/graphql/requests/mutation.generateRoutine';
import { delay } from '@/src/utils/yoga/utils-yoga';
import { useMutation, useLazyQuery } from '@apollo/client/react';
import { Breadcrumbs, Grid, Link as MuiLink, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import RequireAuth from '@/src/components/auth/require-auth';
import Link from 'next/link';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

export default function CreateRoutine() {
  return (
    <RequireAuth>
      <CreateRoutineContent />
    </RequireAuth>
  );
}

function CreateRoutineContent() {
  const router = useRouter();

  const [form, setForm] = useState<RoutineFormValues>({
    name: '',
    description: '',
    cardColor: '#EAC9D1',
    tags: [],
    level: '',
    emojis: '',
  });
  const [items, setItems] = useState<RoutinePoseDraft[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // AI Generate query (using lazy query for on-demand execution)
  const [generateRoutine] = useLazyQuery<GenerateRoutineResponse, GenerateRoutineVariables>(QUERY_GENERATE_ROUTINE, {
    fetchPolicy: 'network-only',
  });

  const handleAIGenerate = useCallback(
    async (input: AIGenerateInput) => {
      setIsGenerating(true);
      try {
        const { data, error } = await generateRoutine({
          variables: {
            input: {
              description: input.description,
              poseCount: input.poseCount,
              level: input.level,
              avoidContraindications: input.avoidContraindications,
            },
          },
        });

        if (error) {
          throw error;
        }

        if (data?.generateRoutine?.routine) {
          const generated = data.generateRoutine.routine;

          // Clear and fill form with AI-generated data
          setForm({
            name: generated.name || '',
            description: generated.description || '',
            cardColor: '#EAC9D1', // Keep default color
            tags: generated.tags || [],
            level: generated.level || '',
            emojis: generated.emojis || '',
          });

          // Map generated poses to RoutinePoseDraft format
          const generatedPoses: RoutinePoseDraft[] = generated.poses.map((p) => ({
            id: p.pose.id,
            label: p.pose.englishName || p.pose.sanskritName || 'Unknown Pose',
            slug: p.pose.slug || '',
            position: p.position,
            imageUrl: p.pose.images?.[0]?.imageUrl || '',
            timeSeconds: p.timeSeconds,
            notes: p.notes,
          }));

          setItems(generatedPoses);

          const message = data.generateRoutine.message;
          if (message) {
            toast.info(message);
          } else {
            toast.success(`AI generated "${generated.name}" with ${generatedPoses.length} poses!`);
          }
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        toast.error(`Failed to generate routine: ${errorMessage}`);
      } finally {
        setIsGenerating(false);
      }
    },
    [generateRoutine]
  );

  const steps = [
    {
      title: 'Fill Information',
      component: (
        <>
          <AIRoutineGenerator onGenerate={handleAIGenerate} isGenerating={isGenerating} />
          <RoutineStepOneForm value={form} onChange={setForm} tagOptions={[]} disabled={isGenerating} />
        </>
      ),
      stepIcon: <YogaIcon />,
      isValidStepFn: () => {
        return !!form.name || !form.level; //name is required
      },
    },
    {
      title: 'Build Routine',
      component: <RoutineStepTwoBuilder value={items} onChange={setItems} disabled={isGenerating} />,
      stepIcon: <YogaMatIcon />,
      isValidStepFn: () => {
        return items.length > 0; //at least one pose per routine
      },
    },
  ];

  const [createRoutine] = useMutation(MUTATION_CREATE_ROUTINE, {
    onCompleted: (data) => {
      toast.success(`Routine “${data.createRoutine.name}” created`);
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
    createRoutine({
      variables: {
        input: {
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
          <Typography color="text.primary">New Routine</Typography>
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
          Create Routine
        </Typography>
      </Grid>
      <Grid size={12} pt={2} pl={10} pr={10}>
        <HorizontalLinearStepper steps={steps} finishBtnLabel="Save" onSave={onSave} onSaveViewMessage="Creating..." />
      </Grid>
    </>
  );
}
