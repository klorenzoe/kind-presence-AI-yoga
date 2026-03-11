'use client';
import { gql } from '../__generated__';

export interface PoseByEnNameResult {
  __typename?: 'Pose' | undefined;
  id: string;
  slug?: string | null | undefined;
  englishName?: string | null | undefined;
  images: {
    __typename?: 'PoseImage' | undefined;
    imageUrl: string;
    idx: number;
  }[];
}

export const QUERY_POSES_BY_EN_NAME = gql(`
query PoseByEnName($search: String, $limit: Int) {
  poseByEnglishName(search: $search, limit: $limit) {
    id,
    slug,
    englishName,
    images {
      imageUrl
      idx
    }
  }
}
`);
