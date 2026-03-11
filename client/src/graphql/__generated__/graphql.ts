/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: any; output: any; }
  UUID: { input: any; output: any; }
};

export type Chakra = {
  __typename?: 'Chakra';
  color?: Maybe<Scalars['String']['output']>;
  displayName: Scalars['String']['output'];
  element?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  imbalances?: Maybe<Scalars['String']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  qualities?: Maybe<Scalars['String']['output']>;
  sanskritName?: Maybe<Scalars['String']['output']>;
  seedMantra?: Maybe<Scalars['String']['output']>;
  sortOrder: Scalars['Int']['output'];
};

export type Contraindication = {
  __typename?: 'Contraindication';
  displayName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
};

export type CreateRoutineInput = {
  cardColor?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  embedding?: InputMaybe<Array<Scalars['Float']['input']>>;
  emojis?: InputMaybe<Scalars['String']['input']>;
  level?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  poses: Array<RoutinePoseInput>;
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type EditRoutineInput = {
  cardColor?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  embedding?: InputMaybe<Array<Scalars['Float']['input']>>;
  emojis?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  level?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  poses: Array<RoutinePoseInput>;
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type Mutation = {
  __typename?: 'Mutation';
  createRoutine: Routine;
  editRoutine: Routine;
};


export type MutationCreateRoutineArgs = {
  input: CreateRoutineInput;
};


export type MutationEditRoutineArgs = {
  input: EditRoutineInput;
};

export type PaginationInput = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  page?: InputMaybe<Scalars['Int']['input']>;
};

export type Pose = {
  __typename?: 'Pose';
  balanceType?: Maybe<Scalars['String']['output']>;
  benefits?: Maybe<Scalars['String']['output']>;
  breathPattern?: Maybe<Scalars['String']['output']>;
  categories: Array<PoseCategory>;
  chakras: Array<Chakra>;
  contraindications: Array<Contraindication>;
  createdAt: Scalars['DateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  difficulty?: Maybe<PoseDifficulty>;
  difficultyId?: Maybe<Scalars['ID']['output']>;
  englishName?: Maybe<Scalars['String']['output']>;
  id: Scalars['UUID']['output'];
  images: Array<PoseImage>;
  isBackbend: Scalars['Boolean']['output'];
  isInversion: Scalars['Boolean']['output'];
  isTwist: Scalars['Boolean']['output'];
  plane?: Maybe<Scalars['String']['output']>;
  props: Array<PoseProp>;
  sanskritName?: Maybe<Scalars['String']['output']>;
  sanskritUtf8?: Maybe<Scalars['String']['output']>;
  slug?: Maybe<Scalars['String']['output']>;
  source?: Maybe<Scalars['String']['output']>;
  spanishName?: Maybe<Scalars['String']['output']>;
  status: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type PoseCategory = {
  __typename?: 'PoseCategory';
  color?: Maybe<Scalars['String']['output']>;
  displayName: Scalars['String']['output'];
  icon?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  sortOrder: Scalars['Int']['output'];
};

export type PoseDifficulty = {
  __typename?: 'PoseDifficulty';
  color?: Maybe<Scalars['String']['output']>;
  displayName: Scalars['String']['output'];
  icon?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  sortOrder: Scalars['Int']['output'];
};

export type PoseFilter = {
  categories: Array<Scalars['ID']['input']>;
  chakras?: InputMaybe<Array<Scalars['ID']['input']>>;
  difficultyId?: InputMaybe<Scalars['ID']['input']>;
  not_contains_contraindications?: InputMaybe<Array<Scalars['ID']['input']>>;
  text?: InputMaybe<Scalars['String']['input']>;
};

export type PoseImage = {
  __typename?: 'PoseImage';
  alt?: Maybe<Scalars['String']['output']>;
  attribution?: Maybe<Scalars['String']['output']>;
  idx: Scalars['Int']['output'];
  imageUrl: Scalars['String']['output'];
  poseId: Scalars['UUID']['output'];
};

export type PosePage = {
  __typename?: 'PosePage';
  hasNext: Scalars['Boolean']['output'];
  hasPrev: Scalars['Boolean']['output'];
  items: Array<Pose>;
  nextPage?: Maybe<Scalars['Int']['output']>;
  page: Scalars['Int']['output'];
  pageSize: Scalars['Int']['output'];
  prevPage?: Maybe<Scalars['Int']['output']>;
  total: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type PoseProp = {
  __typename?: 'PoseProp';
  note?: Maybe<Scalars['String']['output']>;
  prop: Prop;
};

export type Prop = {
  __typename?: 'Prop';
  displayName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
};

export type Query = {
  __typename?: 'Query';
  _ping: Scalars['String']['output'];
  chakras: Array<Chakra>;
  contraindications: Array<Contraindication>;
  pose?: Maybe<Pose>;
  poseByEnglishName: Array<Pose>;
  poseCategories: Array<PoseCategory>;
  poseDifficulties: Array<PoseDifficulty>;
  poses: PosePage;
  routine?: Maybe<Routine>;
  routines: RoutinePage;
};


export type QueryPoseArgs = {
  slug: Scalars['String']['input'];
};


export type QueryPoseByEnglishNameArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPosesArgs = {
  filter?: InputMaybe<PoseFilter>;
  pagination?: InputMaybe<PaginationInput>;
};


export type QueryRoutineArgs = {
  id: Scalars['ID']['input'];
};


export type QueryRoutinesArgs = {
  filter?: InputMaybe<RoutineFilter>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<RoutineOrderBy>;
  page?: InputMaybe<Scalars['Int']['input']>;
};

export type Routine = {
  __typename?: 'Routine';
  cardColor?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  emojis?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  level?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  ownerId: Scalars['String']['output'];
  poses: Array<RoutinePose>;
  tags?: Maybe<Array<Scalars['String']['output']>>;
  updatedAt: Scalars['String']['output'];
};

export type RoutineFilter = {
  level?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  ownerId?: InputMaybe<Scalars['String']['input']>;
  tagsAll?: InputMaybe<Array<Scalars['String']['input']>>;
  tagsAny?: InputMaybe<Array<Scalars['String']['input']>>;
  text?: InputMaybe<Scalars['String']['input']>;
};

export enum RoutineOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  NameAsc = 'NAME_ASC',
  NameDesc = 'NAME_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC'
}

export type RoutinePage = {
  __typename?: 'RoutinePage';
  hasNext: Scalars['Boolean']['output'];
  hasPrev: Scalars['Boolean']['output'];
  items: Array<Routine>;
  nextPage?: Maybe<Scalars['Int']['output']>;
  page: Scalars['Int']['output'];
  pageSize: Scalars['Int']['output'];
  prevPage?: Maybe<Scalars['Int']['output']>;
  total: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type RoutinePose = {
  __typename?: 'RoutinePose';
  createdAt: Scalars['String']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  pose: Pose;
  poseId: Scalars['ID']['output'];
  position: Scalars['Int']['output'];
  routineId: Scalars['ID']['output'];
  routinePoseId: Scalars['ID']['output'];
  timeSeconds?: Maybe<Scalars['Int']['output']>;
  updatedAt: Scalars['String']['output'];
};

export type RoutinePoseInput = {
  notes?: InputMaybe<Scalars['String']['input']>;
  poseId: Scalars['ID']['input'];
  position: Scalars['Int']['input'];
  timeSeconds?: InputMaybe<Scalars['Int']['input']>;
};

export type PoseCategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type PoseCategoriesQuery = { __typename?: 'Query', poseCategories: Array<{ __typename?: 'PoseCategory', id: string, displayName: string, sortOrder: number, color?: string | null, icon?: string | null }> };

export type ChakrasQueryVariables = Exact<{ [key: string]: never; }>;


export type ChakrasQuery = { __typename?: 'Query', chakras: Array<{ __typename?: 'Chakra', id: string, displayName: string, sanskritName?: string | null, sortOrder: number, color?: string | null }> };

export type ContraindicationsQueryVariables = Exact<{ [key: string]: never; }>;


export type ContraindicationsQuery = { __typename?: 'Query', contraindications: Array<{ __typename?: 'Contraindication', id: string, displayName: string }> };

export type PoseDifficultiesQueryVariables = Exact<{ [key: string]: never; }>;


export type PoseDifficultiesQuery = { __typename?: 'Query', poseDifficulties: Array<{ __typename?: 'PoseDifficulty', id: string, displayName: string, sortOrder: number, color?: string | null, icon?: string | null }> };

export type MutationMutationVariables = Exact<{
  input: CreateRoutineInput;
}>;


export type MutationMutation = { __typename?: 'Mutation', createRoutine: { __typename?: 'Routine', name: string } };

export type EditRoutineMutationVariables = Exact<{
  input: EditRoutineInput;
}>;


export type EditRoutineMutation = { __typename?: 'Mutation', editRoutine: { __typename?: 'Routine', name: string } };

export type PoseQueryVariables = Exact<{
  slug: Scalars['String']['input'];
}>;


export type PoseQuery = { __typename?: 'Query', pose?: { __typename?: 'Pose', id: any, difficultyId?: string | null, slug?: string | null, englishName?: string | null, spanishName?: string | null, sanskritName?: string | null, sanskritUtf8?: string | null, description?: string | null, benefits?: string | null, breathPattern?: string | null, isInversion: boolean, isBackbend: boolean, isTwist: boolean, balanceType?: string | null, plane?: string | null, source?: string | null, difficulty?: { __typename?: 'PoseDifficulty', displayName: string, color?: string | null, icon?: string | null } | null, images: Array<{ __typename?: 'PoseImage', idx: number, imageUrl: string }>, categories: Array<{ __typename?: 'PoseCategory', displayName: string, color?: string | null, icon?: string | null }>, props: Array<{ __typename?: 'PoseProp', prop: { __typename?: 'Prop', displayName: string } }>, contraindications: Array<{ __typename?: 'Contraindication', displayName: string }>, chakras: Array<{ __typename?: 'Chakra', displayName: string, sanskritName?: string | null, color?: string | null, element?: string | null, seedMantra?: string | null, location?: string | null, qualities?: string | null, imbalances?: string | null }> } | null };

export type PoseByEnNameQueryVariables = Exact<{
  search?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type PoseByEnNameQuery = { __typename?: 'Query', poseByEnglishName: Array<{ __typename?: 'Pose', id: any, slug?: string | null, englishName?: string | null, images: Array<{ __typename?: 'PoseImage', imageUrl: string, idx: number }> }> };

export type PosesQueryVariables = Exact<{
  pagination?: InputMaybe<PaginationInput>;
  filter?: InputMaybe<PoseFilter>;
}>;


export type PosesQuery = { __typename?: 'Query', poses: { __typename?: 'PosePage', total: number, totalPages: number, prevPage?: number | null, pageSize: number, page: number, nextPage?: number | null, hasPrev: boolean, hasNext: boolean, items: Array<{ __typename?: 'Pose', id: any, slug?: string | null, englishName?: string | null, spanishName?: string | null, sanskritName?: string | null, sanskritUtf8?: string | null, difficulty?: { __typename?: 'PoseDifficulty', displayName: string, color?: string | null, icon?: string | null } | null, images: Array<{ __typename?: 'PoseImage', idx: number, imageUrl: string }>, categories: Array<{ __typename?: 'PoseCategory', displayName: string, color?: string | null, icon?: string | null }>, props: Array<{ __typename?: 'PoseProp', prop: { __typename?: 'Prop', displayName: string } }>, contraindications: Array<{ __typename?: 'Contraindication', displayName: string }>, chakras: Array<{ __typename?: 'Chakra', displayName: string, sanskritName?: string | null, color?: string | null }> }> } };

export type QueryQueryVariables = Exact<{
  routineId: Scalars['ID']['input'];
}>;


export type QueryQuery = { __typename?: 'Query', routine?: { __typename?: 'Routine', id: string, ownerId: string, name: string, description?: string | null, cardColor?: string | null, tags?: Array<string> | null, level?: string | null, emojis?: string | null, createdAt: string, updatedAt: string, poses: Array<{ __typename?: 'RoutinePose', timeSeconds?: number | null, position: number, poseId: string, notes?: string | null, pose: { __typename?: 'Pose', slug?: string | null, id: any, englishName?: string | null, images: Array<{ __typename?: 'PoseImage', imageUrl: string, idx: number }> } }> } | null };

export type RoutinesQueryVariables = Exact<{
  filter?: InputMaybe<RoutineFilter>;
  page?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<RoutineOrderBy>;
}>;


export type RoutinesQuery = { __typename?: 'Query', routines: { __typename?: 'RoutinePage', page: number, pageSize: number, total: number, totalPages: number, hasPrev: boolean, hasNext: boolean, prevPage?: number | null, nextPage?: number | null, items: Array<{ __typename?: 'Routine', id: string, ownerId: string, name: string, description?: string | null, cardColor?: string | null, tags?: Array<string> | null, level?: string | null, emojis?: string | null, createdAt: string, updatedAt: string, poses: Array<{ __typename?: 'RoutinePose', routinePoseId: string, routineId: string, poseId: string, position: number, timeSeconds?: number | null, notes?: string | null, createdAt: string, updatedAt: string, pose: { __typename?: 'Pose', id: any, difficultyId?: string | null, slug?: string | null, englishName?: string | null, spanishName?: string | null, sanskritName?: string | null, sanskritUtf8?: string | null, description?: string | null, benefits?: string | null, breathPattern?: string | null, isInversion: boolean, isBackbend: boolean, isTwist: boolean, balanceType?: string | null, plane?: string | null, source?: string | null, status: string, createdAt: any, updatedAt: any, difficulty?: { __typename?: 'PoseDifficulty', id: string, displayName: string, sortOrder: number, color?: string | null, icon?: string | null } | null, images: Array<{ __typename?: 'PoseImage', poseId: any, idx: number, imageUrl: string, alt?: string | null, attribution?: string | null }>, categories: Array<{ __typename?: 'PoseCategory', id: string, displayName: string, sortOrder: number, color?: string | null, icon?: string | null }>, props: Array<{ __typename?: 'PoseProp', note?: string | null, prop: { __typename?: 'Prop', id: string, displayName: string } }>, contraindications: Array<{ __typename?: 'Contraindication', id: string, displayName: string }>, chakras: Array<{ __typename?: 'Chakra', id: string, displayName: string, sanskritName?: string | null, sortOrder: number, color?: string | null, element?: string | null, seedMantra?: string | null, location?: string | null, qualities?: string | null, imbalances?: string | null }> } }> }> } };


export const PoseCategoriesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PoseCategories"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"poseCategories"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"icon"}}]}}]}}]} as unknown as DocumentNode<PoseCategoriesQuery, PoseCategoriesQueryVariables>;
export const ChakrasDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Chakras"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"chakras"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritName"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"color"}}]}}]}}]} as unknown as DocumentNode<ChakrasQuery, ChakrasQueryVariables>;
export const ContraindicationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Contraindications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contraindications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}}]} as unknown as DocumentNode<ContraindicationsQuery, ContraindicationsQueryVariables>;
export const PoseDifficultiesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PoseDifficulties"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"poseDifficulties"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"icon"}}]}}]}}]} as unknown as DocumentNode<PoseDifficultiesQuery, PoseDifficultiesQueryVariables>;
export const MutationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Mutation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateRoutineInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createRoutine"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<MutationMutation, MutationMutationVariables>;
export const EditRoutineDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"EditRoutine"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"EditRoutineInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"editRoutine"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<EditRoutineMutation, EditRoutineMutationVariables>;
export const PoseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Pose"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"slug"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pose"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"slug"},"value":{"kind":"Variable","name":{"kind":"Name","value":"slug"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"difficulty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"icon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"difficultyId"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"englishName"}},{"kind":"Field","name":{"kind":"Name","value":"spanishName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritUtf8"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"benefits"}},{"kind":"Field","name":{"kind":"Name","value":"breathPattern"}},{"kind":"Field","name":{"kind":"Name","value":"isInversion"}},{"kind":"Field","name":{"kind":"Name","value":"isBackbend"}},{"kind":"Field","name":{"kind":"Name","value":"isTwist"}},{"kind":"Field","name":{"kind":"Name","value":"balanceType"}},{"kind":"Field","name":{"kind":"Name","value":"plane"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"images"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"idx"}},{"kind":"Field","name":{"kind":"Name","value":"imageUrl"}}]}},{"kind":"Field","name":{"kind":"Name","value":"categories"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"icon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"props"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"prop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"contraindications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"chakras"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritName"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"element"}},{"kind":"Field","name":{"kind":"Name","value":"seedMantra"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"qualities"}},{"kind":"Field","name":{"kind":"Name","value":"imbalances"}}]}}]}}]}}]} as unknown as DocumentNode<PoseQuery, PoseQueryVariables>;
export const PoseByEnNameDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PoseByEnName"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"poseByEnglishName"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"englishName"}},{"kind":"Field","name":{"kind":"Name","value":"images"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"imageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"idx"}}]}}]}}]}}]} as unknown as DocumentNode<PoseByEnNameQuery, PoseByEnNameQueryVariables>;
export const PosesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Poses"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"pagination"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"PaginationInput"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"PoseFilter"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"poses"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"pagination"},"value":{"kind":"Variable","name":{"kind":"Name","value":"pagination"}}},{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"difficulty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"icon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"englishName"}},{"kind":"Field","name":{"kind":"Name","value":"spanishName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritUtf8"}},{"kind":"Field","name":{"kind":"Name","value":"images"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"idx"}},{"kind":"Field","name":{"kind":"Name","value":"imageUrl"}}]}},{"kind":"Field","name":{"kind":"Name","value":"categories"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"icon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"props"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"prop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"contraindications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"chakras"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritName"}},{"kind":"Field","name":{"kind":"Name","value":"color"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"totalPages"}},{"kind":"Field","name":{"kind":"Name","value":"prevPage"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"nextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPrev"}},{"kind":"Field","name":{"kind":"Name","value":"hasNext"}}]}}]}}]} as unknown as DocumentNode<PosesQuery, PosesQueryVariables>;
export const QueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Query"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"routineId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"routine"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"routineId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"cardColor"}},{"kind":"Field","name":{"kind":"Name","value":"tags"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"emojis"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"poses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"timeSeconds"}},{"kind":"Field","name":{"kind":"Name","value":"position"}},{"kind":"Field","name":{"kind":"Name","value":"poseId"}},{"kind":"Field","name":{"kind":"Name","value":"notes"}},{"kind":"Field","name":{"kind":"Name","value":"pose"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"englishName"}},{"kind":"Field","name":{"kind":"Name","value":"images"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"imageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"idx"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<QueryQuery, QueryQueryVariables>;
export const RoutinesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Routines"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"RoutineFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"page"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"orderBy"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"RoutineOrderBy"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"routines"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}},{"kind":"Argument","name":{"kind":"Name","value":"page"},"value":{"kind":"Variable","name":{"kind":"Name","value":"page"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"orderBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"orderBy"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"cardColor"}},{"kind":"Field","name":{"kind":"Name","value":"tags"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"emojis"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"poses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"routinePoseId"}},{"kind":"Field","name":{"kind":"Name","value":"routineId"}},{"kind":"Field","name":{"kind":"Name","value":"poseId"}},{"kind":"Field","name":{"kind":"Name","value":"position"}},{"kind":"Field","name":{"kind":"Name","value":"timeSeconds"}},{"kind":"Field","name":{"kind":"Name","value":"notes"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"pose"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"difficulty"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"icon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"difficultyId"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"englishName"}},{"kind":"Field","name":{"kind":"Name","value":"spanishName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritUtf8"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"benefits"}},{"kind":"Field","name":{"kind":"Name","value":"breathPattern"}},{"kind":"Field","name":{"kind":"Name","value":"isInversion"}},{"kind":"Field","name":{"kind":"Name","value":"isBackbend"}},{"kind":"Field","name":{"kind":"Name","value":"isTwist"}},{"kind":"Field","name":{"kind":"Name","value":"balanceType"}},{"kind":"Field","name":{"kind":"Name","value":"plane"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}},{"kind":"Field","name":{"kind":"Name","value":"images"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"poseId"}},{"kind":"Field","name":{"kind":"Name","value":"idx"}},{"kind":"Field","name":{"kind":"Name","value":"imageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"attribution"}}]}},{"kind":"Field","name":{"kind":"Name","value":"categories"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"icon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"props"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"prop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"note"}}]}},{"kind":"Field","name":{"kind":"Name","value":"contraindications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}}]}},{"kind":"Field","name":{"kind":"Name","value":"chakras"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"sanskritName"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"element"}},{"kind":"Field","name":{"kind":"Name","value":"seedMantra"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"qualities"}},{"kind":"Field","name":{"kind":"Name","value":"imbalances"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"totalPages"}},{"kind":"Field","name":{"kind":"Name","value":"hasPrev"}},{"kind":"Field","name":{"kind":"Name","value":"hasNext"}},{"kind":"Field","name":{"kind":"Name","value":"prevPage"}},{"kind":"Field","name":{"kind":"Name","value":"nextPage"}}]}}]}}]} as unknown as DocumentNode<RoutinesQuery, RoutinesQueryVariables>;