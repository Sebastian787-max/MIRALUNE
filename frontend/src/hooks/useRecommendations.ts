import { useCallback, useMemo } from 'react';
import {
  mergeRecommendationProfile,
  type SessionInteraction,
  type TasteProfile,
} from '../features/recommendations/tasteProfile';
import { loadPersonalizedRecommendations } from '../services/recommendationService';
import { useDebouncedValue } from './useDebouncedValue';
import { useAsync } from './useAsync';
import type { Genre } from '../services/seriesService';

export function useRecommendations(
  profile: TasteProfile,
  sessionInteractions: SessionInteraction[],
  genres: Genre[],
  canLoad: boolean,
) {
  const debouncedInteractions = useDebouncedValue(sessionInteractions, 500);
  const effectiveProfile = useMemo(
    () => mergeRecommendationProfile(profile, debouncedInteractions, genres),
    [debouncedInteractions, genres, profile],
  );
  const loader = useCallback(
    (signal: AbortSignal) =>
      loadPersonalizedRecommendations(effectiveProfile, genres, signal),
    [effectiveProfile, genres],
  );
  const result = useAsync(canLoad ? loader : null);

  return {
    profile: effectiveProfile,
    state: result.state,
    retry: result.retry,
  };
}
