/**
 * Listing Page
 *
 * A reusable page component for displaying paginated lists of shows.
 * Used for:
 * - Most popular shows
 * - Popular ongoing dramas
 * - Recently added episodes
 * - Genre‑specific listings
 * - Country‑specific listings
 *
 * Features:
 * - Dynamic SEO titles/descriptions based on listing type
 * - Pagination with loading states
 * - Error and empty state handling
 */
import { useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, AlertCircle, Play, List } from 'lucide-react';
import { useListingQuery } from '../hooks/useQueries';
import ShowCard from '../components/ShowCard';
import { SkeletonShowCard } from '../components/SkeletonCard';
import SEOHead from '../components/SEOHead';

type ListingType = 'most-popular' | 'popular-ongoing' | 'recently-added' | 'genre' | 'country';

const TITLES: Record<ListingType, string> = {
  'most-popular': 'Most Popular',
  'popular-ongoing': 'Popular Ongoing',
  'recently-added': 'Recently Added',
  'genre': 'Genre',
  'country': 'Country',
};

interface ListingProps {
  type: ListingType;
}

export default function Listing({ type }: ListingProps) {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const [page, setPage] = useState(1);

  const { data, isFetching: loading, isError: error, refetch } = useListingQuery(type, slug, page);

  const title = slug
    ? slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    : TITLES[type];

  const seoTitleMap: Record<ListingType, string> = {
    'most-popular': 'Most Popular Korean Dramas & Asian Series',
    'popular-ongoing': 'Popular Ongoing Korean Dramas – Currently Airing',
    'recently-added': 'Recently Added Korean Dramas & Asian Movies',
    'genre': `${title} Korean Dramas & Asian Series`,
    'country': `${title} Dramas & Series – Watch Online Free`,
  };

  const descMap: Record<ListingType, string> = {
    'most-popular': 'Browse the most popular Korean dramas and Asian series everyone is watching right now. Stream free with English subtitles on Dramalie.',
    'popular-ongoing': 'Watch currently airing Korean dramas and popular ongoing Asian shows. New episodes added daily. Free streaming with English subtitles on Dramalie.',
    'recently-added': 'Discover the latest Korean dramas, Chinese series, and Asian movies recently added to Dramalie. New content updated every day.',
    'genre': `Watch the best ${title} Korean dramas and Asian series online free with English subtitles. Full episodes on Dramalie.`,
    'country': `Stream ${title} dramas, movies, and TV series online free with English subtitles. Complete episodes on Dramalie.`,
  };

  const keywordsMap: Record<ListingType, string> = {
    'most-popular': 'most popular korean dramas, top kdrama, popular asian dramas, best korean series',
    'popular-ongoing': 'ongoing korean dramas, currently airing kdrama, popular ongoing asian series',
    'recently-added': 'recently added korean dramas, new kdrama episodes, latest asian dramas',
    'genre': `${title} kdrama, ${title} korean drama, ${title} asian series`,
    'country': `${title} drama, ${title} series, ${title} korean drama`,
  };

  const seoTitle = seoTitleMap[type];
  const basePath = location.pathname.split('?')[0];
  const prevPage = page > 1 ? `${basePath}?page=${page - 1}` : undefined;
  const nextPage = `${basePath}?page=${page + 1}`;

  const itemListJsonLd = data && data.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: seoTitle,
    url: `https://dramalie.com${basePath}`,
    numberOfItems: data.length,
    itemListElement: data.slice(0, 20).map((show, i) => ({
      '@type': 'ListItem',
      position: (page - 1) * 24 + i + 1,
      name: show.title,
      url: `https://dramalie.com/show/${show.id}`,
    })),
  } : undefined;

  return (
    <div className="max-w-[1600px] mx-auto p-4 md:p-6 space-y-6">
      <SEOHead
        title={page > 1 ? `${seoTitle} – Page ${page}` : seoTitle}
        description={descMap[type]}
        keywords={keywordsMap[type]}
        url={basePath}
        prev={page > 1 ? prevPage : undefined}
        next={!loading && data && data.length > 0 ? nextPage : undefined}
        jsonLd={itemListJsonLd}
      />
      <div className="flex items-center justify-between">
        <div>
          {(type === 'genre' || type === 'country') && (
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1 capitalize">{type}</p>
          )}
          <h1 className="text-3xl font-bold dark:text-white">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-9 h-9 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-400 font-medium px-2">Page {page}</span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={data !== undefined && data?.length === 0}
            className="w-9 h-9 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {error ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <AlertCircle className="w-12 h-12 text-red-500" />
          <p className="text-gray-600 dark:text-gray-400">Failed to load data.</p>
          <button
            onClick={() => refetch()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Country: thumbnail-free list view */}
          {type === 'country' ? (
            <div className="flex flex-col divide-y divide-gray-100 dark:divide-gray-800 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
              {loading && !data
                ? Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 animate-pulse">
                      <div className="w-8 h-4 bg-gray-200 dark:bg-gray-700 rounded shrink-0" />
                      <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                      <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                    </div>
                  ))
                : data?.length === 0
                  ? (
                      <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                        No results found.
                      </div>
                    )
                  : data?.map((show, idx) => (
                      <Link
                        key={show.id}
                        to={`/show/${show.id}`}
                        className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors group"
                      >
                        {/* Row number */}
                        <span className="w-8 text-xs font-bold text-gray-400 dark:text-gray-500 shrink-0 text-center">
                          {(page - 1) * 24 + idx + 1}
                        </span>

                        {/* Play icon */}
                        <div className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 flex items-center justify-center shrink-0 transition-colors">
                          <Play className="w-4 h-4 text-gray-500 dark:text-gray-400 group-hover:text-blue-500 fill-current transition-colors" />
                        </div>

                        {/* Title */}
                        <span className="flex-1 text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                          {show.title}
                        </span>

                        {/* Meta badges */}
                        <div className="flex items-center gap-2 shrink-0 text-[10px] font-bold text-gray-500 dark:text-gray-400">
                          {show.type && (
                            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">{show.type}</span>
                          )}
                          {show.episode && (
                            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded flex items-center gap-0.5">
                              <List className="w-3 h-3" /> {show.episode}
                            </span>
                          )}
                          {show.year && (
                            <span className="hidden sm:inline px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">{show.year}</span>
                          )}
                        </div>
                      </Link>
                    ))}
            </div>
          ) : (
            /* Default grid view for all other listing types */
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {loading && !data
                ? Array.from({ length: 24 }).map((_, i) => <SkeletonShowCard key={i} />)
                : data?.length === 0
                  ? (
                      <div className="col-span-full text-center py-20 text-gray-500 dark:text-gray-400">
                        No results found.
                      </div>
                    )
                  : data?.map(show => (
                      <ShowCard
                        key={show.id}
                        id={show.id}
                        title={show.title}
                        image={show.image}
                        type={show.type}
                        year={show.year}
                        episode={show.episode}
                        linkPrefix={type === 'recently-added' ? '/watch' : '/show'}
                      />
                    ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && data && data.length > 0 && (
            <div className="flex items-center justify-center gap-3 pt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-5 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 font-medium text-sm transition-colors flex items-center gap-1 dark:text-gray-200"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Page {page}</span>
              <button
                onClick={() => setPage(p => p + 1)}
                className="px-5 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 font-medium text-sm transition-colors flex items-center gap-1 dark:text-gray-200"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
