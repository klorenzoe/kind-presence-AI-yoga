import { RoutineFilter, RoutineOrderBy } from '@/src/graphql/__generated__/types';

export interface RoutineArgs {
  filter?: RoutineFilter | null;
  page?: number | null;
  limit?: number | null;
  orderBy?: RoutineOrderBy | null;
}

export interface Routine {
  pk: string;
  sk: string;
  accessibility: string;
  approvationForPublic: boolean;
  autorComments: string;
  coverImage: string;
  createdBy: CreatedBy;
  customTags: string[];
  description: string;
  difficulty: string;
  duration: string;
  favs: Favs;
  id: string;
  music: Music;
  name: string;
  objective: string[];
  poses: Pose[];
  purpose: string[];
  specialNeeds: string[];
  userCreator: string;
  rate: {
    rateQuantity: number;
    rateSum: number;
    value: number;
  };
}

interface Pose {
  id: string;
  img: string;
  type: string;
  audio?: string;
  delayMs?: number;
}

interface Music {
  link?: string;
}

interface Favs {
  quantity: number;
}

interface CreatedBy {
  email: string;
  user: string;
}

interface Audio {
  link?: string;
}
