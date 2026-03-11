import gql from 'graphql-tag'

export const typeDefs = gql`
  # ================================
  # Enums
  # ================================
  enum RoutineOrderBy {
    CREATED_AT_ASC
    CREATED_AT_DESC
    UPDATED_AT_ASC
    UPDATED_AT_DESC
    NAME_ASC
    NAME_DESC
  }

  # ================================
  # Scalars
  # ================================
  scalar DateTime
  scalar UUID

  # ================================
  # (catalog.*)
  # ================================
  type PoseDifficulty {
    id: ID!
    displayName: String!
    sortOrder: Int!
    color: String
    icon: String
  }

  type PoseCategory {
    id: ID!
    displayName: String!
    sortOrder: Int!
    color: String
    icon: String
  }

  type Prop {
    id: ID!
    displayName: String!
  }

  type Contraindication {
    id: ID!
    displayName: String!
  }

  type Chakra {
    id: ID!
    displayName: String!
    sanskritName: String
    sortOrder: Int!
    color: String
    element: String
    seedMantra: String
    location: String
    qualities: String
    imbalances: String
  }

  # ================================
  # (yoga.*)
  # ================================
  type Pose {
    id: UUID!
    difficulty: PoseDifficulty
    difficultyId: ID
    slug: String
    englishName: String
    spanishName: String
    sanskritName: String
    sanskritUtf8: String
    description: String
    benefits: String
    breathPattern: String
    isInversion: Boolean!
    isBackbend: Boolean!
    isTwist: Boolean!
    balanceType: String
    plane: String
    source: String
    status: String!
    createdAt: DateTime!
    updatedAt: DateTime!

    images: [PoseImage!]!
    categories: [PoseCategory!]!
    props: [PoseProp!]!
    contraindications: [Contraindication!]!
    chakras: [Chakra!]!
  }

  type PoseImage {
    poseId: UUID!
    idx: Int!
    imageUrl: String!
    alt: String
    attribution: String
  }

  type PoseProp {
    prop: Prop!
    note: String
  }

  enum RoutineStatus {
    enabled
    disabled
  }

  type Routine {
    id: ID!
    ownerId: String!
    name: String!
    description: String
    cardColor: String
    tags: [String!]
    level: String
    emojis: String
    status: RoutineStatus!
    isPublic: Boolean!
    createdAt: String!
    updatedAt: String!
    poses: [RoutinePose!]!
  }

  type RoutinePose {
    routinePoseId: ID!
    routineId: ID!
    poseId: ID!
    position: Int!
    timeSeconds: Int
    notes: String
    createdAt: String!
    updatedAt: String!
    pose: Pose!
  }

  # ================================
  # Inputs
  # ================================

  input RoutinePoseInput {
    poseId: ID!
    position: Int!
    timeSeconds: Int
    notes: String
  }

  input CreateRoutineInput {
    name: String!
    description: String
    cardColor: String
    emojis: String
    tags: [String!]
    level: String
    embedding: [Float!]
    poses: [RoutinePoseInput!]!
  }

  input EditRoutineInput {
    id: ID!
    name: String
    description: String
    cardColor: String
    tags: [String!]
    level: String
    emojis: String
    embedding: [Float!]
    poses: [RoutinePoseInput!]!
  }

  input PaginationInput {
    limit: Int = 20
    page: Int
  }

  # ================================
  # Pagination and filters
  # ================================

  type PosePage {
    items: [Pose!]!
    page: Int!
    pageSize: Int!
    total: Int!
    totalPages: Int!
    hasPrev: Boolean!
    hasNext: Boolean!
    prevPage: Int
    nextPage: Int
  }

  type RoutinePage {
    items: [Routine!]!
    page: Int!
    pageSize: Int!
    total: Int!
    totalPages: Int!
    hasPrev: Boolean!
    hasNext: Boolean!
    prevPage: Int
    nextPage: Int
  }

  input PoseFilter {
    text: String # use the TSV (tsvector) full-text search
    difficultyId: ID
    categories: [ID!]!
    not_contains_contraindications: [ID!]
    chakras: [ID!]
  }

  input RoutineFilter {
    text: String
    name: String # complete word match on routine name
    ownerId: String
    level: String
    status: String # filter by routine status (e.g., enabled, disabled)
    tagsAny: [String!]
    tagsAll: [String!]
  }

  # ================================
  # Routine Suggestions (AI-powered)
  # ================================
  input SuggestRoutinesInput {
    """
    Natural language query describing what the user is looking for
    """
    query: String!
    """
    Optional: filter by owner ID
    """
    ownerId: String
    """
    Optional: filter by level (beginner, intermediate, advanced)
    """
    level: String
    """
    Optional: filter by tags (any match)
    """
    tagsAny: [String!]
  }

  type RoutineSuggestion {
    """
    The routine ID
    """
    routineId: ID!
    """
    Similarity score between 0 and 1 (1 = perfect match)
    """
    similarity: Float!
    """
    The full routine object
    """
    routine: Routine
  }

  type SuggestRoutinesResult {
    """
    Array of suggested routines (max 3), empty if no match >= 80% similarity
    """
    suggestions: [RoutineSuggestion!]!
    """
    Message to display if no suggestions found
    """
    message: String
  }

  # ================================
  # Pose Suggestions (AI-powered semantic search)
  # ================================
  input SuggestPosesInput {
    """
    Natural language query describing what the user is looking for
    (e.g., "poses for flexibility", "backbend poses for beginners")
    """
    query: String!
    """
    Maximum number of suggestions (default: 10, max: 20)
    """
    limit: Int
    """
    Minimum similarity threshold 0-1 (default: 0.8)
    """
    threshold: Float
    """
    Optional: filter by difficulty ID
    """
    difficultyId: String
    """
    Optional: filter for backbend poses only
    """
    isBackbend: Boolean
    """
    Optional: filter for inversion poses only
    """
    isInversion: Boolean
    """
    Optional: filter for twist poses only
    """
    isTwist: Boolean
    """
    Optional: filter by category IDs (any match)
    """
    categoriesAny: [String!]
    """
    Optional: exclude poses with these contraindication IDs
    """
    excludeContraindications: [String!]
    """
    Optional: filter by chakra IDs (any match)
    """
    chakrasAny: [String!]
  }

  type PoseSuggestion {
    """
    The pose ID
    """
    poseId: ID!
    """
    Similarity score between 0 and 1 (1 = perfect match)
    """
    similarity: Float!
    """
    The full pose object
    """
    pose: Pose
  }

  type SuggestPosesResult {
    """
    Array of suggested poses, empty if no match >= threshold
    """
    suggestions: [PoseSuggestion!]!
    """
    Message to display if no suggestions found
    """
    message: String
  }

  # ================================
  # Queries
  # ================================
  type Query {
    _ping: String!

    # Poses
    pose(slug: String!): Pose
    poses(filter: PoseFilter, pagination: PaginationInput): PosePage!
    poseByEnglishName(search: String, limit: Int = 50): [Pose!]!

    # Pose Suggestions (AI-powered semantic search)
    """
    Suggest poses based on natural language query.
    Example: "poses for flexibility", "backbend poses for beginners"
    Requires authentication.
    """
    suggestPoses(input: SuggestPosesInput!): SuggestPosesResult!

    # Catalogs
    poseDifficulties: [PoseDifficulty!]!
    poseCategories: [PoseCategory!]!
    contraindications: [Contraindication!]!
    chakras: [Chakra!]!

    # Routines
    routines(
      filter: RoutineFilter
      page: Int = 1
      limit: Int = 20
      orderBy: RoutineOrderBy = UPDATED_AT_DESC
    ): RoutinePage!
    routine(id: ID!): Routine

    """
    Get routines owned by the currently authenticated user.
    Requires authentication.
    """
    myRoutines(page: Int = 1, limit: Int = 20): RoutinePage!

    # Routine Suggestions (AI-powered semantic search)
    """
    Suggest routines based on natural language query.
    Returns up to 3 routines with >= 80% similarity, or empty array with a message.
    Example: "I have back pain but want a quick yoga routine"
    Requires authentication.
    """
    suggestRoutines(input: SuggestRoutinesInput!): SuggestRoutinesResult!

    # AI Routine Generation
    """
    Generate a routine suggestion using AI based on user requirements.
    Returns a routine structure (not saved) that can be previewed and optionally saved by the user.
    """
    generateRoutine(input: GenerateRoutineInput!): GenerateRoutineResult!

    # User Validation
    """
    Check if a nickname is unique.
    Returns true if the nickname is available (not registered by any user).
    """
    isNicknameUnique(nickname: String!): Boolean!
  }

  # ================================
  # AI Routine Generation
  # ================================
  input GenerateRoutineInput {
    """
    User's description of what they want (e.g., "I have back pain but want a relaxing routine")
    """
    description: String!
    """
    Number of poses to include in the routine
    """
    poseCount: Int!
    """
    Difficulty level: beginner, intermediate, advanced
    """
    level: String!
    """
    Optional: specific categories to focus on
    """
    categories: [String!]
    """
    Optional: contraindications to avoid (e.g., "knee injury", "back pain")
    """
    avoidContraindications: [String!]
  }

  type GeneratedRoutinePose {
    poseId: ID!
    position: Int!
    timeSeconds: Int!
    notes: String
    pose: Pose
  }

  type GeneratedRoutine {
    name: String!
    description: String!
    level: String!
    tags: [String!]!
    emojis: String
    poses: [GeneratedRoutinePose!]!
  }

  type GenerateRoutineResult {
    routine: GeneratedRoutine
    message: String
  }

  type Mutation {
    # User
    """
    Register a nickname for the authenticated user.
    Call this after successful sign-up to claim the nickname.
    Requires authentication.
    """
    registerNickname(nickname: String!): Boolean!

    # Routines
    """
    Create a new routine. Requires authentication.
    The routine will be owned by the authenticated user.
    """
    createRoutine(input: CreateRoutineInput!): Routine!

    """
    Edit an existing routine. Requires authentication.
    User can only edit routines they own.
    """
    editRoutine(input: EditRoutineInput!): Routine!

    """
    Update routine status (enabled/disabled). Requires authentication.
    User can only update routines they own.
    """
    updateRoutineStatus(id: ID!, status: RoutineStatus!): Routine!

    """
    Update routine visibility (public/private). Requires authentication.
    User can only update routines they own.
    """
    updateRoutineVisibility(id: ID!, isPublic: Boolean!): Routine!
  }
`
