'use client';
import * as React from 'react';
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  StepConnector,
  stepConnectorClasses,
  IconButton,
  CircularProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface HorizontalLinearStepperProps {
  steps: {
    title: string;
    component: React.JSX.Element;
    optional?: boolean;
    stepIcon?: React.ReactNode;
    usePanel?: boolean;
    isValidStepFn: () => boolean;
  }[];
  finishBtnLabel?: string;
  finishBtnIcon?: React.JSX.Element;
  onSave: () => void;
  onSaveViewMessage: string;
}

/* ---------- Connector ---------- */
const ColorConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 14,
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    borderRadius: 999,
    background: 'linear-gradient(90deg, rgba(16,185,129,.6) 0%, rgba(59,130,246,.4) 50%, rgba(236,72,153,.6) 100%)',
    opacity: 0.6,
  },
  [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]: {
    opacity: 0.9,
  },
  [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]: {
    opacity: 1,
  },
}));

/* ---------- Step Icon ---------- */
const StepIconRoot = styled('div')<{ ownerState: { active?: boolean; completed?: boolean } }>(({ theme, ownerState }) => ({
  backgroundColor: ownerState.active
    ? theme.palette.success.main
    : theme.palette.mode === 'light'
    ? theme.palette.grey[300]
    : theme.palette.grey[700],
  zIndex: 1,
  color: '#fff',
  width: 32,
  height: 32,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: ownerState.active ? '0 0 0 6px rgba(16,185,129,0.15), 0 8px 20px rgba(0,0,0,.15)' : 'inset 0 -2px 0 rgba(0,0,0,.08)',
  transition: 'all .2s ease',
}));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function PrettyStepIcon(props: any) {
  const { active, completed, className, icon } = props;
  return (
    <StepIconRoot ownerState={{ active, completed }} className={className}>
      {completed ? <CheckRoundedIcon fontSize="small" /> : <Typography variant="caption">{icon}</Typography>}
    </StepIconRoot>
  );
}

/* ---------- Button ---------- */
const PillButton = styled(Button)(({ theme }) => ({
  borderRadius: 999,
  textTransform: 'none',
  paddingInline: 16,
  height: 46,
  width: 150,
}));

export default function HorizontalLinearStepper(props: HorizontalLinearStepperProps) {
  const { steps, finishBtnLabel, finishBtnIcon, onSave, onSaveViewMessage } = props;
  const [activeStep, setActiveStep] = React.useState(0);
  const [skipped, setSkipped] = React.useState(new Set<number>());

  const isStepSkipped = (step: number) => skipped.has(step);

  const handleNext = () => {
    if (!steps[activeStep].isValidStepFn()) {
      toast.error("You can't continue until you complete this step.");
      return;
    }

    let newSkipped = skipped;
    if (isStepSkipped(activeStep)) {
      newSkipped = new Set(newSkipped.values());
      newSkipped.delete(activeStep);
    }
    setActiveStep((s) => s + 1);
    setSkipped(newSkipped);

    // Final Step Next
    if (steps.length - 1 === activeStep) {
      onSave();
    }
  };

  const handleBack = () => setActiveStep((s) => s - 1);

  return (
    <Box sx={{ width: '100%' }}>
      <Stepper alternativeLabel activeStep={activeStep} connector={<ColorConnector />} sx={{ mb: 3 }}>
        {steps.map((step, index) => {
          const stepProps: { completed?: boolean } = {};
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const labelProps: { optional?: React.ReactNode; StepIconComponent?: any; icon?: any } = {};

          if (isStepSkipped(index)) stepProps.completed = false;

          labelProps.StepIconComponent = PrettyStepIcon;
          if (step.stepIcon) {
            labelProps.icon = step.stepIcon;
          }

          if (step.optional) {
            labelProps.optional = (
              <Typography variant="caption" color="text.secondary">
                Optional
              </Typography>
            );
          }

          return (
            <Step key={step.title} {...stepProps}>
              <StepLabel {...labelProps}>{step.title}</StepLabel>
            </Step>
          );
        })}
      </Stepper>

      {activeStep === steps.length ? (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
            <CircularProgress />
            <Typography sx={{ mt: 2, mb: 2 }}>{`${onSaveViewMessage}`}</Typography>
          </Box>
        </>
      ) : (
        <>
          {/* Step Content */}
          <Box sx={{ mb: 2 }}>{steps[activeStep].component}</Box>

          {/* Accions */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <PillButton
              color="inherit"
              disabled={activeStep === 0}
              onClick={handleBack}
              startIcon={<ArrowBackIosNewRoundedIcon />}
              variant="outlined"
            >
              Back
            </PillButton>

            <PillButton
              onClick={handleNext}
              endIcon={activeStep === steps.length - 1 ? finishBtnIcon ?? <DoneAllRoundedIcon /> : <ArrowForwardIosRoundedIcon />}
              variant="contained"
              disableElevation
              color="success"
            >
              {activeStep === steps.length - 1 ? finishBtnLabel ?? 'Finish' : 'Next'}
            </PillButton>
          </Box>
        </>
      )}
    </Box>
  );
}
