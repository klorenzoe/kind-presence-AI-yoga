'use client';
import { gql } from '@apollo/client';

export interface RegisterNicknameResponse {
  registerNickname: boolean;
}

export interface RegisterNicknameVariables {
  nickname: string;
}

export const MUTATION_REGISTER_NICKNAME = gql`
  mutation RegisterNickname($nickname: String!) {
    registerNickname(nickname: $nickname)
  }
`;
