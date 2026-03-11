import {
  GraphQLResolveInfo,
  GraphQLScalarType,
  GraphQLScalarTypeConfig
} from 'graphql'
import { DataSourceContext } from './context'
export type Maybe<T> = T | null
export type InputMaybe<T> = Maybe<T>
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K]
}
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>
}
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>
}
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T
> = { [_ in K]?: never }
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never
    }
export type RequireFields<T, K extends keyof T> = Omit<T, K> & {
  [P in K]-?: NonNullable<T[P]>
}
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string }
  String: { input: string; output: string }
  Boolean: { input: boolean; output: boolean }
  Int: { input: number; output: number }
  Float: { input: number; output: number }
  DateTime: { input: any; output: any }
  UUID: { input: any; output: any }
}

export type Chakra = {
  __typename?: 'Chakra'
  color?: Maybe<Scalars['String']['output']>
  displayName: Scalars['String']['output']
  element?: Maybe<Scalars['String']['output']>
  id: Scalars['ID']['output']
  imbalances?: Maybe<Scalars['String']['output']>
  location?: Maybe<Scalars['String']['output']>
  qualities?: Maybe<Scalars['String']['output']>
  sanskritName?: Maybe<Scalars['String']['output']>
  seedMantra?: Maybe<Scalars['String']['output']>
  sortOrder: Scalars['Int']['output']
}

export type Contraindication = {
  __typename?: 'Contraindication'
  displayName: Scalars['String']['output']
  id: Scalars['ID']['output']
}

export type CreateRoutineInput = {
  cardColor?: InputMaybe<Scalars['String']['input']>
  description?: InputMaybe<Scalars['String']['input']>
  embedding?: InputMaybe<Array<Scalars['Float']['input']>>
  emojis?: InputMaybe<Scalars['String']['input']>
  level?: InputMaybe<Scalars['String']['input']>
  name: Scalars['String']['input']
  poses: Array<RoutinePoseInput>
  tags?: InputMaybe<Array<Scalars['String']['input']>>
}

export type EditRoutineInput = {
  cardColor?: InputMaybe<Scalars['String']['input']>
  description?: InputMaybe<Scalars['String']['input']>
  embedding?: InputMaybe<Array<Scalars['Float']['input']>>
  emojis?: InputMaybe<Scalars['String']['input']>
  id: Scalars['ID']['input']
  level?: InputMaybe<Scalars['String']['input']>
  name?: InputMaybe<Scalars['String']['input']>
  poses: Array<RoutinePoseInput>
  tags?: InputMaybe<Array<Scalars['String']['input']>>
}

export type GenerateRoutineInput = {
  /** Optional: contraindications to avoid (e.g., "knee injury", "back pain") */
  avoidContraindications?: InputMaybe<Array<Scalars['String']['input']>>
  /** Optional: specific categories to focus on */
  categories?: InputMaybe<Array<Scalars['String']['input']>>
  /** User's description of what they want (e.g., "I have back pain but want a relaxing routine") */
  description: Scalars['String']['input']
  /** Difficulty level: beginner, intermediate, advanced */
  level: Scalars['String']['input']
  /** Number of poses to include in the routine */
  poseCount: Scalars['Int']['input']
}

export type GenerateRoutineResult = {
  __typename?: 'GenerateRoutineResult'
  message?: Maybe<Scalars['String']['output']>
  routine?: Maybe<GeneratedRoutine>
}

export type GeneratedRoutine = {
  __typename?: 'GeneratedRoutine'
  description: Scalars['String']['output']
  emojis?: Maybe<Scalars['String']['output']>
  level: Scalars['String']['output']
  name: Scalars['String']['output']
  poses: Array<GeneratedRoutinePose>
  tags: Array<Scalars['String']['output']>
}

export type GeneratedRoutinePose = {
  __typename?: 'GeneratedRoutinePose'
  notes?: Maybe<Scalars['String']['output']>
  pose?: Maybe<Pose>
  poseId: Scalars['ID']['output']
  position: Scalars['Int']['output']
  timeSeconds: Scalars['Int']['output']
}

export type Mutation = {
  __typename?: 'Mutation'
  /**
   * Create a new routine. Requires authentication.
   * The routine will be owned by the authenticated user.
   */
  createRoutine: Routine
  /**
   * Edit an existing routine. Requires authentication.
   * User can only edit routines they own.
   */
  editRoutine: Routine
  /**
   * Register a nickname for the authenticated user.
   * Call this after successful sign-up to claim the nickname.
   * Requires authentication.
   */
  registerNickname: Scalars['Boolean']['output']
  /**
   * Update routine status (enabled/disabled). Requires authentication.
   * User can only update routines they own.
   */
  updateRoutineStatus: Routine
  /**
   * Update routine visibility (public/private). Requires authentication.
   * User can only update routines they own.
   */
  updateRoutineVisibility: Routine
}

export type MutationCreateRoutineArgs = {
  input: CreateRoutineInput
}

export type MutationEditRoutineArgs = {
  input: EditRoutineInput
}

export type MutationRegisterNicknameArgs = {
  nickname: Scalars['String']['input']
}

export type MutationUpdateRoutineStatusArgs = {
  id: Scalars['ID']['input']
  status: RoutineStatus
}

export type MutationUpdateRoutineVisibilityArgs = {
  id: Scalars['ID']['input']
  isPublic: Scalars['Boolean']['input']
}

export type PaginationInput = {
  limit?: InputMaybe<Scalars['Int']['input']>
  page?: InputMaybe<Scalars['Int']['input']>
}

export type Pose = {
  __typename?: 'Pose'
  balanceType?: Maybe<Scalars['String']['output']>
  benefits?: Maybe<Scalars['String']['output']>
  breathPattern?: Maybe<Scalars['String']['output']>
  categories: Array<PoseCategory>
  chakras: Array<Chakra>
  contraindications: Array<Contraindication>
  createdAt: Scalars['DateTime']['output']
  description?: Maybe<Scalars['String']['output']>
  difficulty?: Maybe<PoseDifficulty>
  difficultyId?: Maybe<Scalars['ID']['output']>
  englishName?: Maybe<Scalars['String']['output']>
  id: Scalars['UUID']['output']
  images: Array<PoseImage>
  isBackbend: Scalars['Boolean']['output']
  isInversion: Scalars['Boolean']['output']
  isTwist: Scalars['Boolean']['output']
  plane?: Maybe<Scalars['String']['output']>
  props: Array<PoseProp>
  sanskritName?: Maybe<Scalars['String']['output']>
  sanskritUtf8?: Maybe<Scalars['String']['output']>
  slug?: Maybe<Scalars['String']['output']>
  source?: Maybe<Scalars['String']['output']>
  spanishName?: Maybe<Scalars['String']['output']>
  status: Scalars['String']['output']
  updatedAt: Scalars['DateTime']['output']
}

export type PoseCategory = {
  __typename?: 'PoseCategory'
  color?: Maybe<Scalars['String']['output']>
  displayName: Scalars['String']['output']
  icon?: Maybe<Scalars['String']['output']>
  id: Scalars['ID']['output']
  sortOrder: Scalars['Int']['output']
}

export type PoseDifficulty = {
  __typename?: 'PoseDifficulty'
  color?: Maybe<Scalars['String']['output']>
  displayName: Scalars['String']['output']
  icon?: Maybe<Scalars['String']['output']>
  id: Scalars['ID']['output']
  sortOrder: Scalars['Int']['output']
}

export type PoseFilter = {
  categories: Array<Scalars['ID']['input']>
  chakras?: InputMaybe<Array<Scalars['ID']['input']>>
  difficultyId?: InputMaybe<Scalars['ID']['input']>
  not_contains_contraindications?: InputMaybe<Array<Scalars['ID']['input']>>
  text?: InputMaybe<Scalars['String']['input']>
}

export type PoseImage = {
  __typename?: 'PoseImage'
  alt?: Maybe<Scalars['String']['output']>
  attribution?: Maybe<Scalars['String']['output']>
  idx: Scalars['Int']['output']
  imageUrl: Scalars['String']['output']
  poseId: Scalars['UUID']['output']
}

export type PosePage = {
  __typename?: 'PosePage'
  hasNext: Scalars['Boolean']['output']
  hasPrev: Scalars['Boolean']['output']
  items: Array<Pose>
  nextPage?: Maybe<Scalars['Int']['output']>
  page: Scalars['Int']['output']
  pageSize: Scalars['Int']['output']
  prevPage?: Maybe<Scalars['Int']['output']>
  total: Scalars['Int']['output']
  totalPages: Scalars['Int']['output']
}

export type PoseProp = {
  __typename?: 'PoseProp'
  note?: Maybe<Scalars['String']['output']>
  prop: Prop
}

export type PoseSuggestion = {
  __typename?: 'PoseSuggestion'
  /** The full pose object */
  pose?: Maybe<Pose>
  /** The pose ID */
  poseId: Scalars['ID']['output']
  /** Similarity score between 0 and 1 (1 = perfect match) */
  similarity: Scalars['Float']['output']
}

export type Prop = {
  __typename?: 'Prop'
  displayName: Scalars['String']['output']
  id: Scalars['ID']['output']
}

export type Query = {
  __typename?: 'Query'
  _ping: Scalars['String']['output']
  chakras: Array<Chakra>
  contraindications: Array<Contraindication>
  /**
   * Generate a routine suggestion using AI based on user requirements.
   * Returns a routine structure (not saved) that can be previewed and optionally saved by the user.
   */
  generateRoutine: GenerateRoutineResult
  /**
   * Check if a nickname is unique.
   * Returns true if the nickname is available (not registered by any user).
   */
  isNicknameUnique: Scalars['Boolean']['output']
  /**
   * Get routines owned by the currently authenticated user.
   * Requires authentication.
   */
  myRoutines: RoutinePage
  pose?: Maybe<Pose>
  poseByEnglishName: Array<Pose>
  poseCategories: Array<PoseCategory>
  poseDifficulties: Array<PoseDifficulty>
  poses: PosePage
  routine?: Maybe<Routine>
  routines: RoutinePage
  /**
   * Suggest poses based on natural language query.
   * Example: "poses for flexibility", "backbend poses for beginners"
   * Requires authentication.
   */
  suggestPoses: SuggestPosesResult
  /**
   * Suggest routines based on natural language query.
   * Returns up to 3 routines with >= 80% similarity, or empty array with a message.
   * Example: "I have back pain but want a quick yoga routine"
   * Requires authentication.
   */
  suggestRoutines: SuggestRoutinesResult
}

export type QueryGenerateRoutineArgs = {
  input: GenerateRoutineInput
}

export type QueryIsNicknameUniqueArgs = {
  nickname: Scalars['String']['input']
}

export type QueryMyRoutinesArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>
  page?: InputMaybe<Scalars['Int']['input']>
}

export type QueryPoseArgs = {
  slug: Scalars['String']['input']
}

export type QueryPoseByEnglishNameArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>
  search?: InputMaybe<Scalars['String']['input']>
}

export type QueryPosesArgs = {
  filter?: InputMaybe<PoseFilter>
  pagination?: InputMaybe<PaginationInput>
}

export type QueryRoutineArgs = {
  id: Scalars['ID']['input']
}

export type QueryRoutinesArgs = {
  filter?: InputMaybe<RoutineFilter>
  limit?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<RoutineOrderBy>
  page?: InputMaybe<Scalars['Int']['input']>
}

export type QuerySuggestPosesArgs = {
  input: SuggestPosesInput
}

export type QuerySuggestRoutinesArgs = {
  input: SuggestRoutinesInput
}

export type Routine = {
  __typename?: 'Routine'
  cardColor?: Maybe<Scalars['String']['output']>
  createdAt: Scalars['String']['output']
  description?: Maybe<Scalars['String']['output']>
  emojis?: Maybe<Scalars['String']['output']>
  id: Scalars['ID']['output']
  isPublic: Scalars['Boolean']['output']
  level?: Maybe<Scalars['String']['output']>
  name: Scalars['String']['output']
  ownerId: Scalars['String']['output']
  poses: Array<RoutinePose>
  status: RoutineStatus
  tags?: Maybe<Array<Scalars['String']['output']>>
  updatedAt: Scalars['String']['output']
}

export type RoutineFilter = {
  level?: InputMaybe<Scalars['String']['input']>
  name?: InputMaybe<Scalars['String']['input']>
  ownerId?: InputMaybe<Scalars['String']['input']>
  status?: InputMaybe<Scalars['String']['input']>
  tagsAll?: InputMaybe<Array<Scalars['String']['input']>>
  tagsAny?: InputMaybe<Array<Scalars['String']['input']>>
  text?: InputMaybe<Scalars['String']['input']>
}

export enum RoutineOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  NameAsc = 'NAME_ASC',
  NameDesc = 'NAME_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC'
}

export type RoutinePage = {
  __typename?: 'RoutinePage'
  hasNext: Scalars['Boolean']['output']
  hasPrev: Scalars['Boolean']['output']
  items: Array<Routine>
  nextPage?: Maybe<Scalars['Int']['output']>
  page: Scalars['Int']['output']
  pageSize: Scalars['Int']['output']
  prevPage?: Maybe<Scalars['Int']['output']>
  total: Scalars['Int']['output']
  totalPages: Scalars['Int']['output']
}

export type RoutinePose = {
  __typename?: 'RoutinePose'
  createdAt: Scalars['String']['output']
  notes?: Maybe<Scalars['String']['output']>
  pose: Pose
  poseId: Scalars['ID']['output']
  position: Scalars['Int']['output']
  routineId: Scalars['ID']['output']
  routinePoseId: Scalars['ID']['output']
  timeSeconds?: Maybe<Scalars['Int']['output']>
  updatedAt: Scalars['String']['output']
}

export type RoutinePoseInput = {
  notes?: InputMaybe<Scalars['String']['input']>
  poseId: Scalars['ID']['input']
  position: Scalars['Int']['input']
  timeSeconds?: InputMaybe<Scalars['Int']['input']>
}

export enum RoutineStatus {
  Disabled = 'disabled',
  Enabled = 'enabled'
}

export type RoutineSuggestion = {
  __typename?: 'RoutineSuggestion'
  /** The full routine object */
  routine?: Maybe<Routine>
  /** The routine ID */
  routineId: Scalars['ID']['output']
  /** Similarity score between 0 and 1 (1 = perfect match) */
  similarity: Scalars['Float']['output']
}

export type SuggestPosesInput = {
  /** Optional: filter by category IDs (any match) */
  categoriesAny?: InputMaybe<Array<Scalars['String']['input']>>
  /** Optional: filter by chakra IDs (any match) */
  chakrasAny?: InputMaybe<Array<Scalars['String']['input']>>
  /** Optional: filter by difficulty ID */
  difficultyId?: InputMaybe<Scalars['String']['input']>
  /** Optional: exclude poses with these contraindication IDs */
  excludeContraindications?: InputMaybe<Array<Scalars['String']['input']>>
  /** Optional: filter for backbend poses only */
  isBackbend?: InputMaybe<Scalars['Boolean']['input']>
  /** Optional: filter for inversion poses only */
  isInversion?: InputMaybe<Scalars['Boolean']['input']>
  /** Optional: filter for twist poses only */
  isTwist?: InputMaybe<Scalars['Boolean']['input']>
  /** Maximum number of suggestions (default: 10, max: 20) */
  limit?: InputMaybe<Scalars['Int']['input']>
  /**
   * Natural language query describing what the user is looking for
   * (e.g., "poses for flexibility", "backbend poses for beginners")
   */
  query: Scalars['String']['input']
  /** Minimum similarity threshold 0-1 (default: 0.8) */
  threshold?: InputMaybe<Scalars['Float']['input']>
}

export type SuggestPosesResult = {
  __typename?: 'SuggestPosesResult'
  /** Message to display if no suggestions found */
  message?: Maybe<Scalars['String']['output']>
  /** Array of suggested poses, empty if no match >= threshold */
  suggestions: Array<PoseSuggestion>
}

export type SuggestRoutinesInput = {
  /** Optional: filter by level (beginner, intermediate, advanced) */
  level?: InputMaybe<Scalars['String']['input']>
  /** Optional: filter by owner ID */
  ownerId?: InputMaybe<Scalars['String']['input']>
  /** Natural language query describing what the user is looking for */
  query: Scalars['String']['input']
  /** Optional: filter by tags (any match) */
  tagsAny?: InputMaybe<Array<Scalars['String']['input']>>
}

export type SuggestRoutinesResult = {
  __typename?: 'SuggestRoutinesResult'
  /** Message to display if no suggestions found */
  message?: Maybe<Scalars['String']['output']>
  /** Array of suggested routines (max 3), empty if no match >= 80% similarity */
  suggestions: Array<RoutineSuggestion>
}

export type ResolverTypeWrapper<T> = Promise<T> | T

export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>
}
export type Resolver<
  TResult,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>
> =
  | ResolverFn<TResult, TParent, TContext, TArgs>
  | ResolverWithResolve<TResult, TParent, TContext, TArgs>

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>

export interface SubscriptionSubscriberObject<
  TResult,
  TKey extends string,
  TParent,
  TContext,
  TArgs
> {
  subscribe: SubscriptionSubscribeFn<
    { [key in TKey]: TResult },
    TParent,
    TContext,
    TArgs
  >
  resolve?: SubscriptionResolveFn<
    TResult,
    { [key in TKey]: TResult },
    TContext,
    TArgs
  >
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>
}

export type SubscriptionObject<
  TResult,
  TKey extends string,
  TParent,
  TContext,
  TArgs
> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>

export type SubscriptionResolver<
  TResult,
  TKey extends string,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>
> =
  | ((
      ...args: any[]
    ) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>

export type TypeResolveFn<
  TTypes,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>
> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>

export type IsTypeOfResolverFn<
  T = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>
> = (
  obj: T,
  context: TContext,
  info: GraphQLResolveInfo
) => boolean | Promise<boolean>

export type NextResolverFn<T> = () => Promise<T>

export type DirectiveResolverFn<
  TResult = Record<PropertyKey, never>,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>
> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>
  Chakra: ResolverTypeWrapper<Chakra>
  Contraindication: ResolverTypeWrapper<Contraindication>
  CreateRoutineInput: CreateRoutineInput
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>
  EditRoutineInput: EditRoutineInput
  Float: ResolverTypeWrapper<Scalars['Float']['output']>
  GenerateRoutineInput: GenerateRoutineInput
  GenerateRoutineResult: ResolverTypeWrapper<GenerateRoutineResult>
  GeneratedRoutine: ResolverTypeWrapper<GeneratedRoutine>
  GeneratedRoutinePose: ResolverTypeWrapper<GeneratedRoutinePose>
  ID: ResolverTypeWrapper<Scalars['ID']['output']>
  Int: ResolverTypeWrapper<Scalars['Int']['output']>
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>
  PaginationInput: PaginationInput
  Pose: ResolverTypeWrapper<Pose>
  PoseCategory: ResolverTypeWrapper<PoseCategory>
  PoseDifficulty: ResolverTypeWrapper<PoseDifficulty>
  PoseFilter: PoseFilter
  PoseImage: ResolverTypeWrapper<PoseImage>
  PosePage: ResolverTypeWrapper<PosePage>
  PoseProp: ResolverTypeWrapper<PoseProp>
  PoseSuggestion: ResolverTypeWrapper<PoseSuggestion>
  Prop: ResolverTypeWrapper<Prop>
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>
  Routine: ResolverTypeWrapper<Routine>
  RoutineFilter: RoutineFilter
  RoutineOrderBy: RoutineOrderBy
  RoutinePage: ResolverTypeWrapper<RoutinePage>
  RoutinePose: ResolverTypeWrapper<RoutinePose>
  RoutinePoseInput: RoutinePoseInput
  RoutineStatus: RoutineStatus
  RoutineSuggestion: ResolverTypeWrapper<RoutineSuggestion>
  String: ResolverTypeWrapper<Scalars['String']['output']>
  SuggestPosesInput: SuggestPosesInput
  SuggestPosesResult: ResolverTypeWrapper<SuggestPosesResult>
  SuggestRoutinesInput: SuggestRoutinesInput
  SuggestRoutinesResult: ResolverTypeWrapper<SuggestRoutinesResult>
  UUID: ResolverTypeWrapper<Scalars['UUID']['output']>
}

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Boolean: Scalars['Boolean']['output']
  Chakra: Chakra
  Contraindication: Contraindication
  CreateRoutineInput: CreateRoutineInput
  DateTime: Scalars['DateTime']['output']
  EditRoutineInput: EditRoutineInput
  Float: Scalars['Float']['output']
  GenerateRoutineInput: GenerateRoutineInput
  GenerateRoutineResult: GenerateRoutineResult
  GeneratedRoutine: GeneratedRoutine
  GeneratedRoutinePose: GeneratedRoutinePose
  ID: Scalars['ID']['output']
  Int: Scalars['Int']['output']
  Mutation: Record<PropertyKey, never>
  PaginationInput: PaginationInput
  Pose: Pose
  PoseCategory: PoseCategory
  PoseDifficulty: PoseDifficulty
  PoseFilter: PoseFilter
  PoseImage: PoseImage
  PosePage: PosePage
  PoseProp: PoseProp
  PoseSuggestion: PoseSuggestion
  Prop: Prop
  Query: Record<PropertyKey, never>
  Routine: Routine
  RoutineFilter: RoutineFilter
  RoutinePage: RoutinePage
  RoutinePose: RoutinePose
  RoutinePoseInput: RoutinePoseInput
  RoutineSuggestion: RoutineSuggestion
  String: Scalars['String']['output']
  SuggestPosesInput: SuggestPosesInput
  SuggestPosesResult: SuggestPosesResult
  SuggestRoutinesInput: SuggestRoutinesInput
  SuggestRoutinesResult: SuggestRoutinesResult
  UUID: Scalars['UUID']['output']
}

export type ChakraResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['Chakra'] = ResolversParentTypes['Chakra']
> = {
  color?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  element?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  imbalances?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  location?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  qualities?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  sanskritName?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  seedMantra?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  sortOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
}

export type ContraindicationResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['Contraindication'] = ResolversParentTypes['Contraindication']
> = {
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
}

export interface DateTimeScalarConfig
  extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime'
}

export type GenerateRoutineResultResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['GenerateRoutineResult'] = ResolversParentTypes['GenerateRoutineResult']
> = {
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  routine?: Resolver<
    Maybe<ResolversTypes['GeneratedRoutine']>,
    ParentType,
    ContextType
  >
}

export type GeneratedRoutineResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['GeneratedRoutine'] = ResolversParentTypes['GeneratedRoutine']
> = {
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  emojis?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  level?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  poses?: Resolver<
    Array<ResolversTypes['GeneratedRoutinePose']>,
    ParentType,
    ContextType
  >
  tags?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>
}

export type GeneratedRoutinePoseResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['GeneratedRoutinePose'] = ResolversParentTypes['GeneratedRoutinePose']
> = {
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  pose?: Resolver<Maybe<ResolversTypes['Pose']>, ParentType, ContextType>
  poseId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  position?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  timeSeconds?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
}

export type MutationResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']
> = {
  createRoutine?: Resolver<
    ResolversTypes['Routine'],
    ParentType,
    ContextType,
    RequireFields<MutationCreateRoutineArgs, 'input'>
  >
  editRoutine?: Resolver<
    ResolversTypes['Routine'],
    ParentType,
    ContextType,
    RequireFields<MutationEditRoutineArgs, 'input'>
  >
  registerNickname?: Resolver<
    ResolversTypes['Boolean'],
    ParentType,
    ContextType,
    RequireFields<MutationRegisterNicknameArgs, 'nickname'>
  >
  updateRoutineStatus?: Resolver<
    ResolversTypes['Routine'],
    ParentType,
    ContextType,
    RequireFields<MutationUpdateRoutineStatusArgs, 'id' | 'status'>
  >
  updateRoutineVisibility?: Resolver<
    ResolversTypes['Routine'],
    ParentType,
    ContextType,
    RequireFields<MutationUpdateRoutineVisibilityArgs, 'id' | 'isPublic'>
  >
}

export type PoseResolvers<
  ContextType = DataSourceContext,
  ParentType extends ResolversParentTypes['Pose'] = ResolversParentTypes['Pose']
> = {
  balanceType?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  benefits?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  breathPattern?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  categories?: Resolver<
    Array<ResolversTypes['PoseCategory']>,
    ParentType,
    ContextType
  >
  chakras?: Resolver<Array<ResolversTypes['Chakra']>, ParentType, ContextType>
  contraindications?: Resolver<
    Array<ResolversTypes['Contraindication']>,
    ParentType,
    ContextType
  >
  createdAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>
  description?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  difficulty?: Resolver<
    Maybe<ResolversTypes['PoseDifficulty']>,
    ParentType,
    ContextType
  >
  difficultyId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>
  englishName?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  id?: Resolver<ResolversTypes['UUID'], ParentType, ContextType>
  images?: Resolver<Array<ResolversTypes['PoseImage']>, ParentType, ContextType>
  isBackbend?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>
  isInversion?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>
  isTwist?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>
  plane?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  props?: Resolver<Array<ResolversTypes['PoseProp']>, ParentType, ContextType>
  sanskritName?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  sanskritUtf8?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  slug?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  source?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  spanishName?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  updatedAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>
}

export type PoseCategoryResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['PoseCategory'] = ResolversParentTypes['PoseCategory']
> = {
  color?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  icon?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  sortOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
}

export type PoseDifficultyResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['PoseDifficulty'] = ResolversParentTypes['PoseDifficulty']
> = {
  color?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  icon?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  sortOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
}

export type PoseImageResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['PoseImage'] = ResolversParentTypes['PoseImage']
> = {
  alt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  attribution?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  idx?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  imageUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  poseId?: Resolver<ResolversTypes['UUID'], ParentType, ContextType>
}

export type PosePageResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['PosePage'] = ResolversParentTypes['PosePage']
> = {
  hasNext?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>
  hasPrev?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>
  items?: Resolver<Array<ResolversTypes['Pose']>, ParentType, ContextType>
  nextPage?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>
  page?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  pageSize?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  prevPage?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>
  total?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  totalPages?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
}

export type PosePropResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['PoseProp'] = ResolversParentTypes['PoseProp']
> = {
  note?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  prop?: Resolver<ResolversTypes['Prop'], ParentType, ContextType>
}

export type PoseSuggestionResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['PoseSuggestion'] = ResolversParentTypes['PoseSuggestion']
> = {
  pose?: Resolver<Maybe<ResolversTypes['Pose']>, ParentType, ContextType>
  poseId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  similarity?: Resolver<ResolversTypes['Float'], ParentType, ContextType>
}

export type PropResolvers<
  ContextType = DataSourceContext,
  ParentType extends ResolversParentTypes['Prop'] = ResolversParentTypes['Prop']
> = {
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
}

export type QueryResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['Query'] = ResolversParentTypes['Query']
> = {
  _ping?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  chakras?: Resolver<Array<ResolversTypes['Chakra']>, ParentType, ContextType>
  contraindications?: Resolver<
    Array<ResolversTypes['Contraindication']>,
    ParentType,
    ContextType
  >
  generateRoutine?: Resolver<
    ResolversTypes['GenerateRoutineResult'],
    ParentType,
    ContextType,
    RequireFields<QueryGenerateRoutineArgs, 'input'>
  >
  isNicknameUnique?: Resolver<
    ResolversTypes['Boolean'],
    ParentType,
    ContextType,
    RequireFields<QueryIsNicknameUniqueArgs, 'nickname'>
  >
  myRoutines?: Resolver<
    ResolversTypes['RoutinePage'],
    ParentType,
    ContextType,
    RequireFields<QueryMyRoutinesArgs, 'limit' | 'page'>
  >
  pose?: Resolver<
    Maybe<ResolversTypes['Pose']>,
    ParentType,
    ContextType,
    RequireFields<QueryPoseArgs, 'slug'>
  >
  poseByEnglishName?: Resolver<
    Array<ResolversTypes['Pose']>,
    ParentType,
    ContextType,
    RequireFields<QueryPoseByEnglishNameArgs, 'limit'>
  >
  poseCategories?: Resolver<
    Array<ResolversTypes['PoseCategory']>,
    ParentType,
    ContextType
  >
  poseDifficulties?: Resolver<
    Array<ResolversTypes['PoseDifficulty']>,
    ParentType,
    ContextType
  >
  poses?: Resolver<
    ResolversTypes['PosePage'],
    ParentType,
    ContextType,
    Partial<QueryPosesArgs>
  >
  routine?: Resolver<
    Maybe<ResolversTypes['Routine']>,
    ParentType,
    ContextType,
    RequireFields<QueryRoutineArgs, 'id'>
  >
  routines?: Resolver<
    ResolversTypes['RoutinePage'],
    ParentType,
    ContextType,
    RequireFields<QueryRoutinesArgs, 'limit' | 'orderBy' | 'page'>
  >
  suggestPoses?: Resolver<
    ResolversTypes['SuggestPosesResult'],
    ParentType,
    ContextType,
    RequireFields<QuerySuggestPosesArgs, 'input'>
  >
  suggestRoutines?: Resolver<
    ResolversTypes['SuggestRoutinesResult'],
    ParentType,
    ContextType,
    RequireFields<QuerySuggestRoutinesArgs, 'input'>
  >
}

export type RoutineResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['Routine'] = ResolversParentTypes['Routine']
> = {
  cardColor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  description?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >
  emojis?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  isPublic?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>
  level?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  ownerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  poses?: Resolver<
    Array<ResolversTypes['RoutinePose']>,
    ParentType,
    ContextType
  >
  status?: Resolver<ResolversTypes['RoutineStatus'], ParentType, ContextType>
  tags?: Resolver<
    Maybe<Array<ResolversTypes['String']>>,
    ParentType,
    ContextType
  >
  updatedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>
}

export type RoutinePageResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['RoutinePage'] = ResolversParentTypes['RoutinePage']
> = {
  hasNext?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>
  hasPrev?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>
  items?: Resolver<Array<ResolversTypes['Routine']>, ParentType, ContextType>
  nextPage?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>
  page?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  pageSize?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  prevPage?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>
  total?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  totalPages?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
}

export type RoutinePoseResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['RoutinePose'] = ResolversParentTypes['RoutinePose']
> = {
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>
  notes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  pose?: Resolver<ResolversTypes['Pose'], ParentType, ContextType>
  poseId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  position?: Resolver<ResolversTypes['Int'], ParentType, ContextType>
  routineId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  routinePoseId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  timeSeconds?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>
  updatedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>
}

export type RoutineSuggestionResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['RoutineSuggestion'] = ResolversParentTypes['RoutineSuggestion']
> = {
  routine?: Resolver<Maybe<ResolversTypes['Routine']>, ParentType, ContextType>
  routineId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>
  similarity?: Resolver<ResolversTypes['Float'], ParentType, ContextType>
}

export type SuggestPosesResultResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['SuggestPosesResult'] = ResolversParentTypes['SuggestPosesResult']
> = {
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  suggestions?: Resolver<
    Array<ResolversTypes['PoseSuggestion']>,
    ParentType,
    ContextType
  >
}

export type SuggestRoutinesResultResolvers<
  ContextType = DataSourceContext,
  ParentType extends
    ResolversParentTypes['SuggestRoutinesResult'] = ResolversParentTypes['SuggestRoutinesResult']
> = {
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>
  suggestions?: Resolver<
    Array<ResolversTypes['RoutineSuggestion']>,
    ParentType,
    ContextType
  >
}

export interface UuidScalarConfig
  extends GraphQLScalarTypeConfig<ResolversTypes['UUID'], any> {
  name: 'UUID'
}

export type Resolvers<ContextType = DataSourceContext> = {
  Chakra?: ChakraResolvers<ContextType>
  Contraindication?: ContraindicationResolvers<ContextType>
  DateTime?: GraphQLScalarType
  GenerateRoutineResult?: GenerateRoutineResultResolvers<ContextType>
  GeneratedRoutine?: GeneratedRoutineResolvers<ContextType>
  GeneratedRoutinePose?: GeneratedRoutinePoseResolvers<ContextType>
  Mutation?: MutationResolvers<ContextType>
  Pose?: PoseResolvers<ContextType>
  PoseCategory?: PoseCategoryResolvers<ContextType>
  PoseDifficulty?: PoseDifficultyResolvers<ContextType>
  PoseImage?: PoseImageResolvers<ContextType>
  PosePage?: PosePageResolvers<ContextType>
  PoseProp?: PosePropResolvers<ContextType>
  PoseSuggestion?: PoseSuggestionResolvers<ContextType>
  Prop?: PropResolvers<ContextType>
  Query?: QueryResolvers<ContextType>
  Routine?: RoutineResolvers<ContextType>
  RoutinePage?: RoutinePageResolvers<ContextType>
  RoutinePose?: RoutinePoseResolvers<ContextType>
  RoutineSuggestion?: RoutineSuggestionResolvers<ContextType>
  SuggestPosesResult?: SuggestPosesResultResolvers<ContextType>
  SuggestRoutinesResult?: SuggestRoutinesResultResolvers<ContextType>
  UUID?: GraphQLScalarType
}
