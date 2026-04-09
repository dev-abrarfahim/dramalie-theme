/**
 * React Query hooks for data fetching.
 *
 * Centralized custom hooks that wrap TanStack Query (React Query) for all API calls.
 * Each hook defines query keys, stale times, and error handling.
 */
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import {
  getHome,
  getDramaDetails,
  getStream,
  getRecentlyAdded,
  getMostPopular,
  getPopularOngoing,
  getByGenre,
  getByCountry,
  search,
  ShowItem,
} from '../services/api';

const MS = {
  home: 5 * 60 * 1000,
  listing: 3 * 60 * 1000,
  detail: 30 * 60 * 1000,
  stream: 5 * 60 * 1000,
  search: 5 * 60 * 1000,
};

export function useHomeQuery() {
  return useQuery({
    queryKey: ['home'],
    queryFn: getHome,
    staleTime: MS.home,
    gcTime: MS.home * 2,
    retry: 1,
  });
}

type TabType = 'most_popular' | 'popular_ongoing' | 'recently_added';

export function useTabQuery(tab: TabType, page: number) {
  return useQuery<ShowItem[]>({
    queryKey: ['tab', tab, page],
    queryFn: () => {
      if (tab === 'most_popular') return getMostPopular(page);
      if (tab === 'popular_ongoing') return getPopularOngoing(page);
      return getRecentlyAdded(page).then(eps =>
        eps.map(ep => ({ ...ep, id: ep.episodeId }))
      );
    },
    staleTime: MS.listing,
    gcTime: MS.listing * 2,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}

type ListingType = 'most-popular' | 'popular-ongoing' | 'recently-added' | 'genre' | 'country';

export function useListingQuery(type: ListingType, slug: string | undefined, page: number) {
  return useQuery<ShowItem[]>({
    queryKey: ['listing', type, slug ?? '', page],
    queryFn: () => {
      if (type === 'most-popular') return getMostPopular(page);
      if (type === 'popular-ongoing') return getPopularOngoing(page);
      if (type === 'recently-added')
        return getRecentlyAdded(page).then(eps =>
          eps.map(ep => ({ ...ep, id: ep.episodeId, year: '' }))
        );
      if (type === 'genre') return getByGenre(slug!, page);
      if (type === 'country') return getByCountry(slug!, page);
      return Promise.resolve([]);
    },
    staleTime: MS.listing,
    gcTime: MS.listing * 2,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}

export function useDramaDetailsQuery(id: string) {
  return useQuery({
    queryKey: ['drama', id],
    queryFn: () => getDramaDetails(id),
    staleTime: MS.detail,
    gcTime: MS.detail * 2,
    retry: 1,
    enabled: !!id,
  });
}

export function useStreamQuery(episodeId: string) {
  return useQuery({
    queryKey: ['stream', episodeId],
    queryFn: () => getStream(episodeId),
    staleTime: MS.stream,
    gcTime: MS.stream * 2,
    retry: 1,
    enabled: !!episodeId,
  });
}

export function useSearchQuery(q: string) {
  return useQuery({
    queryKey: ['search', q],
    queryFn: () => search(q),
    staleTime: MS.search,
    gcTime: MS.search * 2,
    enabled: !!q.trim(),
    retry: 1,
  });
}
