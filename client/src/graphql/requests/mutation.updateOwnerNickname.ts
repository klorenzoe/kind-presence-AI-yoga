'use client';
import { gql } from '@apollo/client';

export interface UpdateOwnerNicknameInput {
  oldNickname: string;
  newNickname: string;
}

export interface UpdateOwnerNicknameResponse {
  updateOwnerNickname: {
    updatedCount: number;
    message?: string | null;
  };
}

export interface UpdateOwnerNicknameVariables {
  input: UpdateOwnerNicknameInput;
}

export const MUTATION_UPDATE_OWNER_NICKNAME = gql`
  mutation UpdateOwnerNickname($input: UpdateOwnerNicknameInput!) {
    updateOwnerNickname(input: $input) {
      updatedCount
      message
    }
  }
`;
