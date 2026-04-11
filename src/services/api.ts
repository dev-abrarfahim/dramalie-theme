/**
 * API Service
 *
 * Centralized module for all HTTP requests to the backend drama API.
 * Contains:
 * - Base URL configuration
 * - Type definitions for all API responses
 * - Helper functions for data transformation
 * - Fallback image URL for broken images
 */
const BASE_URL = 'https://drama-api-ivory.vercel.app';

const FALLBACK_IMAGE = 'https://placehold.co/300x400/1f2937/9ca3af?text=No+Image';

export { FALLBACK_IMAGE };

/**
 * Generic fetcher for API calls.
 * Appends path to BASE_URL, handles HTTP errors, and extracts `data` from response JSON.
 */
async function fetcher<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  const json = await res.json();
  return json.data as T;
}

export async function getHome() {
  return fetcher<HomeData>('/api/home');
}

export async function getRecentlyAdded(page = 1) {
  return fetcher<EpisodeItem[]>(`/api/recently-added?page=${page}`);
}

export async function getMostPopular(page = 1) {
  return fetcher<ShowItem[]>(`/api/most-popular?page=${page}`);
}

export async function getPopularOngoing(page = 1) {
  return fetcher<ShowItem[]>(`/api/popular-ongoing-drama?page=${page}`);
}

export async function getByGenre(genre: string, page = 1) {
  return fetcher<ShowItem[]>(`/api/genre/${genre}?page=${page}`);
}

export async function getByCountry(country: string, page = 1) {
  return fetcher<ShowItem[]>(`/api/country/${country}?page=${page}`);
}

export async function search(query: string, type = '') {
  return fetcher<SearchItem[]>(`/api/search?q=${encodeURIComponent(query)}${type ? `&type=${type}` : ''}`);
}

export async function getDramaDetails(id: string) {
  return fetcher<DramaDetails>(`/api/drama/${id}`);
}

export async function getStream(episodeId: string) {
  return fetcher<StreamData>(`/api/stream/${episodeId}`);
}

export function getDramaIdFromEpisodeId(episodeId: string): string {
  return episodeId.replace(/-episode-\d+$/, '');
}

export function getEpisodeNumber(episodeId: string): number {
  const match = episodeId.match(/-episode-(\d+)$/);
  return match ? parseInt(match[1], 10) : 1;
}

/**
 * Removes external site branding from episode/show descriptions.
 * Strips patterns like "- Asianc - Dramacool:" or "Dramacool:" from titles/descriptions.
 */
export function cleanDescription(text: string): string {
  if (!text) return text;
  return text
    .replace(/\s*[-–]\s*(asianc|dramacool|dramanice|dramafever|kissasian|myasiantv|asianhdplay)\s*[-–:]\s*/gi, ': ')
    .replace(/\s*(asianc|dramacool|dramanice|dramafever|kissasian|myasiantv|asianhdplay)\s*[-–:]\s*/gi, '')
    .replace(/\s*[-–]\s*(asianc|dramacool|dramanice|dramafever|kissasian|myasiantv|asianhdplay)\s*$/gi, '')
    .trim();
}

export interface SpotlightItem {
  title: string;
  image: string;
  episodeId: string;
  type: string;
  episode: string;
  time: string;
  description?: string;
  rating?: number;
  duration?: string;
}

export interface EpisodeItem {
  title: string;
  image: string;
  episodeId: string;
  type: string;
  episode: string;
  time: string;
  link?: string;
}

export interface ShowItem {
  title: string;
  image: string;
  id: string;
  type: string;
  time?: string;
  episode?: string;
  link?: string;
  year?: string;
  rating?: string | number;
}

export interface SearchItem {
  title: string;
  image: string;
  id: string;
  type: string;
  year?: string;
}

export interface GenreItem {
  name: string;
  id: string;
}

export interface CountryItem {
  name: string;
  id: string;
}

export interface ComingEpisode {
  title: string;
  time?: string;
  episode?: string;
  image?: string;
}

export interface HomeData {
  spotlight: SpotlightItem[];
  recent: EpisodeItem[];
  recent_categorized: {
    drama?: EpisodeItem[];
    movies?: EpisodeItem[];
    kshow?: EpisodeItem[];
    [key: string]: EpisodeItem[] | undefined;
  };
  popular: ShowItem[];
  genres: GenreItem[];
  countries: CountryItem[];
  coming_episodes: ComingEpisode[];
  recently_added: EpisodeItem[];
  popular_ongoing_drama: ShowItem[];
  ongoing: ShowItem[];
}

export interface EpisodeListItem {
  title: string;
  episodeId: string;
  type: string;
  date: string;
}

export interface DramaDetails {
  title: string;
  otherName?: string;
  description: string;
  image: string;
  genres: GenreItem[];
  country?: string;
  countryId?: string;
  episodes?: string;
  duration?: string;
  contentRating?: string;
  airsOn?: string;
  producer?: string;
  director?: string;
  status?: string;
  released?: string;
  episodeList: EpisodeListItem[];
}

export interface StreamData {
  title: string;
  iframeUrl: string;
  servers: { name: string; url: string; isDefault: boolean }[];
  defaultServer: { name: string; url: string; isDefault: boolean };
  meta: {
    image: string;
    description?: string;
    episodeNumber?: string;
    duration?: string;
    datePublished?: string;
  };
}
