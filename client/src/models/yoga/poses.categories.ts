interface Color {
  light: string;
}

export interface PoseCategory {
  pk: string;
  sk: string;
  category: string;
  color: Color;
  entity: string;
  key: string;
  label: string;
}

export interface PoseDifficulties {
  pk: string;
  sk: string;
  difficulty: string;
  color: Color;
  entity: string;
  key: string;
  label: string;
}
