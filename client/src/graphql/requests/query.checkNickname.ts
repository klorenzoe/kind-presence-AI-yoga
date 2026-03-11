'use client';
import { gql } from '@apollo/client';

export interface CheckNicknameResponse {
  isNicknameUnique: boolean;
}

export interface CheckNicknameVariables {
  nickname: string;
}

export const QUERY_CHECK_NICKNAME = gql`
  query IsNicknameUnique($nickname: String!) {
    isNicknameUnique(nickname: $nickname)
  }
`;
