/**
 * Home Page
 *
 * The main landing page of the application.
 * Features:
 * - Hero spotlight carousel with auto‑rotation
 * - Genre and country quick‑access buttons
 * - Watch history panel (localStorage‑based)
 * - Tabbed sections for most‑popular, popular‑ongoing, and recently‑added content
 * - SEO‑optimized meta tags and structured data
 * - Responsive grid layouts for movies, K‑shows, and upcoming episodes
 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, Info, List, Star, Clock, MessageSquare, X, User, AlertCircle } from 'lucide-react';
import { useHomeQuery, useTabQuery } from '../hooks/useQueries';
import { FALLBACK_IMAGE, getDramaIdFromEpisodeId, EpisodeItem, ShowItem } from '../services/api';
import ShowCard from '../components/ShowCard';
import { SkeletonShowCard } from '../components/SkeletonCard';
import SEOHead from '../components/SEOHead';

const WATCH_HISTORY_KEY = 'dramalie_watch_history';
const HERO_AUTO_ROTATE_INTERVAL_MS = 5000; // 5 seconds

function getWatchHistory(): EpisodeItem[] {
  try {
    return JSON.parse(localStorage.getItem(WATCH_HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

function removeFromHistory(episodeId: string) {
  const history = getWatchHistory().filter(h => h.episodeId !== episodeId);
  localStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(history));
}

type Tab = 'most_popular' | 'popular_ongoing' | 'recently_added';

/** Rotating messages shown in the community banner subtitle */
const BANNER_MESSAGES = [
  'Share it With your Friends!',
  'Add it to your Bookmarks!',
  'Join our Community',
  'Donate Us!',
];

/** Telegram SVG icon (official brand shape) */
function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

/** Discord SVG icon (official brand shape) */
function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.013.043.031.057a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

/** Community banner with rotating subtitle and social action buttons */
function CommunityBanner() {
  const [msgIndex, setMsgIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      // Fade out → swap message → fade in
      setVisible(false);
      setTimeout(() => {
        setMsgIndex(i => (i + 1) % BANNER_MESSAGES.length);
        setVisible(true);
      }, 300);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gray-100 dark:bg-gray-800/50 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-gray-200 dark:border-gray-800 text-center sm:text-left">
      {/* Left: avatar + text */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="w-12 h-12 bg-gray-800 dark:bg-gray-700 rounded-full flex items-center justify-center shrink-0">
          <User className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-lg dark:text-gray-100">Love the Site?</h3>
          {/* Rotating subtitle with fade transition */}
          <p
            className="text-sm text-gray-500 dark:text-gray-400 transition-opacity duration-300"
            style={{ opacity: visible ? 1 : 0 }}
          >
            {BANNER_MESSAGES[msgIndex]}
          </p>
        </div>
      </div>

      {/* Right: action buttons */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Telegram */}
        <a
          href="https://t.me/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join our Telegram"
          className="w-10 h-10 bg-sky-500 hover:bg-sky-600 rounded-full flex items-center justify-center transition-colors shadow-sm"
        >
          <TelegramIcon className="w-5 h-5 text-white" />
        </a>

        {/* Discord */}
        <a
          href="https://discord.gg/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join our Discord"
          className="w-10 h-10 bg-indigo-500 hover:bg-indigo-600 rounded-full flex items-center justify-center transition-colors shadow-sm"
        >
          <DiscordIcon className="w-5 h-5 text-white" />
        </a>

        {/* Comment / community */}
        <button
          aria-label="Comments"
          className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          <MessageSquare className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const { data: homeData, isPending: homeLoading, isError: homeError } = useHomeQuery();
  const [tab, setTab] = useState<Tab>('most_popular');
  const [tabPage, setTabPage] = useState(1);
  const [heroIndex, setHeroIndex] = useState(0);
  const [watchHistory, setWatchHistory] = useState<EpisodeItem[]>([]);
  const heroTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const navigate = useNavigate();

  const { data: tabData, isFetching: tabLoading } = useTabQuery(tab, tabPage);

  useEffect(() => {
    setWatchHistory(getWatchHistory());
    const onStorage = () => setWatchHistory(getWatchHistory());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const spotlight = useMemo(() => homeData?.spotlight || [], [homeData]);

  useEffect(() => {
    if (spotlight.length === 0) return;
    heroTimer.current = setInterval(() => {
      setHeroIndex((i: number) => (i + 1) % spotlight.length);
    }, HERO_AUTO_ROTATE_INTERVAL_MS);
    return () => { if (heroTimer.current) clearInterval(heroTimer.current); };
  }, [spotlight.length]);

  const prevHero = useCallback(() => {
    if (heroTimer.current) clearInterval(heroTimer.current);
    setHeroIndex((i: number) => (i - 1 + spotlight.length) % spotlight.length);
  }, [spotlight.length]);

  const nextHero = useCallback(() => {
    if (heroTimer.current) clearInterval(heroTimer.current);
    setHeroIndex((i: number) => (i + 1) % spotlight.length);
  }, [spotlight.length]);

  const heroItem = spotlight[heroIndex];
  const genres = useMemo(() => homeData?.genres || [], [homeData]);
  const countries = useMemo(() => homeData?.countries || [], [homeData]);
  const comingEpisodes = useMemo(() => homeData?.coming_episodes || [], [homeData]);

  const movies = useMemo<ShowItem[]>(() =>
    (homeData?.recent_categorized?.movies ?? []).map(ep => ({ ...ep, id: ep.episodeId })),
    [homeData]
  );
  const kshow = useMemo<ShowItem[]>(() =>
    (homeData?.recent_categorized?.kshow ?? []).map(ep => ({ ...ep, id: ep.episodeId })),
    [homeData]
  );

  const handleRemoveHistory = useCallback((e: React.MouseEvent, episodeId: string) => {
    e.preventDefault();
    e.stopPropagation();
    removeFromHistory(episodeId);
    setWatchHistory(getWatchHistory());
  }, []);

  const handleGenreClick = useCallback((genreId: string) => navigate(`/genre/${genreId}`), [navigate]);
  const handleCountryClick = useCallback((countryId: string) => navigate(`/country/${countryId}`), [navigate]);

  const siteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Dramalie',
    url: 'https://dramalie.com',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://dramalie.com/search?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 md:p-6 space-y-8">
      <SEOHead
        title="Watch Korean Dramas & Asian Series Online Free"
        description="Stream Korean dramas, Chinese series, Thai shows, and Asian movies free with English subtitles. New episodes updated daily. The best free kdrama website."
        url="/"
        keywords="korean drama, kdrama, asian drama, watch korean dramas free, kdrama website, korean series online, asian drama website"
        jsonLd={siteJsonLd}
      />
      {/* Hero Section */}
      <div className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden group">
        {homeLoading || !heroItem ? (
          <div className="w-full h-full bg-gray-200 dark:bg-gray-800 animate-pulse" />
        ) : (
          <>
            <img
              src={heroItem.image || FALLBACK_IMAGE}
              alt={heroItem.title}
              width={1200}
              height={500}
              className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
              onError={(e: React.SyntheticEvent<HTMLImageElement>) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/50 to-transparent dark:from-gray-950/95 dark:via-gray-950/60 dark:to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-transparent to-transparent dark:from-gray-950/90 dark:via-transparent dark:to-transparent" />

            <div className="absolute top-4 left-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm pl-3 pr-[11px] md:px-3 py-1.5 rounded-full flex items-center gap-2 text-[11px] md:text-sm -ml-[10px] md:ml-0 font-medium shadow-sm dark:text-gray-200">
              <Clock className="w-4 h-4" /> {heroItem.time || 'Recently Updated'}
            </div>

            <div className="absolute top-4 right-4 flex gap-2 px-0 -mr-[7px] md:mr-0 -mt-[3px] md:mt-0">
              <button onClick={prevHero} className="w-8 h-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 shadow-sm">
                <ChevronLeft className="w-5 h-5 dark:text-white" />
              </button>
              <div className="px-3 h-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-full flex items-center justify-center text-sm font-medium shadow-sm dark:text-gray-200">
                {heroIndex + 1} / {spotlight.length}
              </div>
              <button onClick={nextHero} className="w-8 h-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 shadow-sm">
                <ChevronRight className="w-5 h-5 dark:text-white" />
              </button>
            </div>

            <div className="absolute bottom-4 md:bottom-8 left-4 md:left-8 right-4 md:right-8 max-w-2xl">
              <div className="flex items-center gap-4 mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <span className="flex items-center gap-1 px-3 py-0.5 bg-white/70 dark:bg-gray-900/70 rounded-full backdrop-blur-sm">{heroItem.type}</span>
                <span className="flex items-center gap-1 px-3 py-0.5 bg-white/70 dark:bg-gray-900/70 rounded-full backdrop-blur-sm">{heroItem.episode}</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-[#38bdf8] mb-4 tracking-tight drop-shadow-sm line-clamp-2">
                {heroItem.title}
              </h1>
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-white/80 dark:bg-gray-900/80 rounded-full text-xs font-medium border border-gray-200 dark:border-gray-700 dark:text-gray-300">Updated: {heroItem.time}</span>
                <span className="px-3 py-1 bg-white/80 dark:bg-gray-900/80 rounded-full text-xs font-medium border border-gray-200 dark:border-gray-700 dark:text-gray-300">{heroItem.episode}</span>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/show/${getDramaIdFromEpisodeId(heroItem.episodeId)}`}
                  className="px-6 h-[55px] bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-full font-bold flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-colors flex-1 sm:flex-none"
                >
                  <Info className="w-5 h-5" /> DETAILS
                </Link>
                <Link
                  to={`/watch/${heroItem.episodeId}`}
                  className="px-6 h-[55px] bg-gray-900 dark:bg-gray-700 text-white rounded-full font-bold flex items-center justify-center gap-2 hover:bg-gray-800 dark:hover:bg-gray-600 shadow-sm transition-colors flex-1 sm:flex-none"
                >
                  <Play className="w-5 h-5 fill-current" /> WATCH NOW
                </Link>
              </div>
            </div>
          </>
        )}

        {homeError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex items-center gap-2 text-red-500"><AlertCircle className="w-5 h-5" /> Failed to load</div>
          </div>
        )}
      </div>

      {/* Genre Bar */}
      <div className="flex items-center gap-2 relative">
        <button className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center shrink-0 hover:bg-gray-300 dark:hover:bg-gray-700">
          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <div className="flex-1 overflow-x-auto hide-scrollbar flex gap-2">
          {genres.length === 0
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="px-10 py-3 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse" />
              ))
            : genres.map(genre => (
                <button
                  key={genre.id}
                  onClick={() => handleGenreClick(genre.id)}
                  className="px-4 py-1.5 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap transition-colors"
                >
                  {genre.name}
                </button>
              ))}
        </div>
        <button className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center shrink-0 hover:bg-gray-300 dark:hover:bg-gray-700">
          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* Watch History */}
      {watchHistory.length > 0 && (
        <section>
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">Your Watchlist</p>
              <h2 className="text-2xl font-bold dark:text-white">Watch History</h2>
            </div>
          </div>
          <div className="flex overflow-x-auto hide-scrollbar gap-4 pb-2">
            {watchHistory.map(item => (
              <Link to={`/watch/${item.episodeId}`} key={item.episodeId} className="group cursor-pointer shrink-0 w-40 sm:w-48 md:w-56">
                <div className="relative aspect-video rounded-lg overflow-hidden mb-2 bg-gray-200 dark:bg-gray-800">
                  <img
                    src={item.image || FALLBACK_IMAGE}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                    loading="lazy"
                    decoding="async"
                  />
                  <button
                    onClick={e => handleRemoveHistory(e, item.episodeId)}
                    className="absolute top-2 right-2 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 text-white text-xs font-bold rounded">
                    {item.episode}
                  </div>
                </div>
                <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{item.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Community Banner */}
      <CommunityBanner />

      {/* Ad Banner */}
      <div className="w-full h-24 bg-gray-900 rounded-xl overflow-hidden relative group cursor-pointer">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-black text-2xl tracking-widest drop-shadow-md">ADVERTISEMENT</span>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column (Main Content) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Tabs */}
          <div className="flex items-center justify-between pb-2 gap-4">
            <div className="flex bg-gray-100 dark:bg-gray-800/50 p-1 rounded-lg border border-gray-200 dark:border-gray-800 overflow-x-auto hide-scrollbar flex-1 min-w-0">
              {([
                ['most_popular', 'Most Popular'],
                ['popular_ongoing', 'Popular Ongoing'],
                ['recently_added', 'Recently Added'],
              ] as [Tab, string][]).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => { setTab(key); setTabPage(1); }}
                  className={`px-4 py-1.5 text-sm rounded-md transition-all whitespace-nowrap ${tab === key ? 'font-bold bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setTabPage(p => Math.max(1, p - 1))}
                disabled={tabPage === 1}
                className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
              <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">{tabPage}</span>
              <button
                onClick={() => setTabPage(p => p + 1)}
                className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>

          {/* Show Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {tabLoading && !tabData
              ? Array.from({ length: 12 }).map((_, i) => <SkeletonShowCard key={i} />)
              : (tabData || []).map(show => (
                  <ShowCard
                    key={show.id}
                    id={show.id}
                    title={show.title}
                    image={show.image}
                    type={show.type}
                    year={show.year}
                    episode={show.episode}
                    rating={show.rating}
                    linkPrefix={tab === 'recently_added' ? '/watch' : '/show'}
                  />
                ))}
          </div>

          {/* Category Bar (Countries) */}
          <div className="flex items-center gap-2 relative mt-8">
            <button className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center shrink-0 hover:bg-gray-300 dark:hover:bg-gray-700">
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <div className="flex-1 overflow-x-auto hide-scrollbar flex gap-2">
              {countries.length === 0
                ? Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="px-16 py-4 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
                  ))
                : countries.map(c => (
                    <button
                      key={c.id}
                      onClick={() => handleCountryClick(c.id)}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 whitespace-nowrap transition-colors shadow-sm"
                    >
                      {c.name}
                    </button>
                  ))}
            </div>
            <button className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center shrink-0 hover:bg-gray-300 dark:hover:bg-gray-700">
              <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>

          {/* Upcoming Episodes */}
          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-4 dark:text-white">Upcoming Episodes</h2>
            <div className="space-y-2">
              {homeLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-12 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
                  ))
                : comingEpisodes.length === 0
                  ? <p className="text-sm text-gray-500 dark:text-gray-400">No upcoming episodes available.</p>
                  : comingEpisodes.slice(0, 8).map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800/50 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                        <div className="flex items-center gap-4">
                          {item.time && <span className="text-sm font-mono text-gray-500 dark:text-gray-400 w-12 shrink-0">{item.time}</span>}
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{item.title}</span>
                        </div>
                        {item.episode && (
                          <span className="text-xs font-bold px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-300 shrink-0">{item.episode}</span>
                        )}
                      </div>
                    ))}
            </div>
          </div>
        </div>

        {/* Right Column (Sidebar) */}
        <div className="space-y-6">
          <SidebarSection
            title="Explore Movies"
            items={movies.slice(0, 5)}
            loading={homeLoading}
            linkPrefix="/watch"
          />

          {/* Ad Banner Sidebar */}
          <div className="w-full h-32 bg-gray-900 rounded-xl overflow-hidden relative group cursor-pointer">
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-black text-xl tracking-widest drop-shadow-md text-center px-4">ADVERTISEMENT</span>
            </div>
          </div>

          <SidebarSection
            title="Explore Shows"
            items={kshow.slice(0, 5)}
            loading={homeLoading}
            linkPrefix="/watch"
          />
        </div>
      </div>
    </div>
  );
}

function SidebarSection({ title, items, loading, linkPrefix = '/show' }: { title: string; items: ShowItem[]; loading: boolean; linkPrefix?: string }) {
  return (
    <div className="bg-gray-100 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
      <h2 className="text-lg font-bold mb-4 flex items-center gap-2 dark:text-white">
        <ChevronRight className="w-5 h-5" /> {title}
      </h2>
      <div className="space-y-4">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-16 h-20 rounded-md bg-gray-200 dark:bg-gray-700 shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
                </div>
              </div>
            ))
          : items.length === 0
          ? <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">No content available.</p>
          : items.map(show => (
              <Link to={`${linkPrefix}/${show.id}`} key={show.id} className="flex gap-3 group cursor-pointer">
                <img
                  src={show.image || FALLBACK_IMAGE}
                  alt={show.title}
                  width={64}
                  height={80}
                  className="w-16 h-20 object-cover rounded-md bg-gray-200 dark:bg-gray-700 group-hover:opacity-80 transition-opacity shrink-0"
                  onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                  loading="lazy"
                  decoding="async"
                />
                <div className="flex flex-col justify-between py-0.5 min-w-0">
                  <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{show.title}</h3>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-gray-500 dark:text-gray-400">
                    {show.type && <span className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded">{show.type}</span>}
                    {(show.time ?? show.year) && <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> {show.time ?? show.year}</span>}
                    {show.episode && <span className="flex items-center gap-0.5"><List className="w-3 h-3" /> {show.episode}</span>}
                    {show.rating && <span className="flex items-center gap-0.5"><Star className="w-3 h-3" /> {show.rating}</span>}
                  </div>
                </div>
              </Link>
            ))}
      </div>
      {items.length > 0 && (
        <button className="w-full mt-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-md flex items-center justify-center transition-colors">
          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400 rotate-90" />
        </button>
      )}
    </div>
  );
}
