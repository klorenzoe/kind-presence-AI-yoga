/**
 * Recommenders Module
 *
 * This module contains AI-powered recommenders that can be used across the application.
 * Recommenders use embeddings and semantic search to provide:
 * - Semantic search
 * - Content recommendations
 * - Similarity-based filtering
 */

export { RoutineRecommender } from './routine.recommender'
export type {
  RoutineSuggestion,
  SuggestRoutinesParams
} from './routine.recommender'

export { PoseRecommender } from './pose.recommender'
export type { PoseSuggestion, SuggestPosesParams } from './pose.recommender'
