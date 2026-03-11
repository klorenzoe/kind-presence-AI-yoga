export type RoutineCategories = 'objective' | 'purpose' | 'duration' | 'special needs' | 'difficulties';

interface Color {
  light: string;
}

export interface RoutineObjective {
  pk: string;
  sk: string;
  color: Color;
  description: string;
  entity: string;
  key: string;
  label: string;
  objective: string;
}

export interface RoutineDuration {
  pk: string;
  sk: string;
  color: Color;
  description: string;
  entity: string;
  key: string;
  label: string;
  duration: string;
}

export interface RoutinePurpose {
  pk: string;
  sk: string;
  color: Color;
  description: string;
  entity: string;
  key: string;
  label: string;
  purpose: string;
}

export interface RoutineSpecialNeeds {
  pk: string;
  sk: string;
  color: Color;
  description: string;
  entity: string;
  key: string;
  label: string;
  specialNeed: string;
}

export interface RoutineDifficulties {
  pk: string;
  sk: string;
  difficulty: string;
  color: Color;
  entity: string;
  key: string;
  label: string;
}
