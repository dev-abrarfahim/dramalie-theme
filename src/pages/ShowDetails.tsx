/**
 * ShowDetails Page
 *
 * Displays detailed information about a single drama/show.
 * Includes:
 * - Show poster, title, description, metadata
 * - Episode list with watch links
 * - Related shows recommendations
 * - SEO‑optimized meta tags for each show
 * - Loading and error states
 */
import { useParams, Link, useLocation } from 'react-router-dom';
import { Play, Plus, Search, AlertCircle } from 'lucide-react';
import { useDramaDetailsQuery } from '../hooks/useQueries';
import { FALLBACK_IMAGE } from '../services/api';
import SEOHead from '../components/SEOHead';

export default function ShowDetails() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { data: drama, isPending: loading, isError: error } = useDramaDetailsQuery(id!);

  const firstEpisodeId = drama?.episodeList?.[drama.episodeList.length - 1]?.episodeId;

  if (loading) {
    return (
      <div className="max-w-[1600px] mx-auto p-4 md:p-6">
        <div className="relative w-full rounded-2xl overflow-hidden bg-gray-900">
          <div className="relative z-10 p-6 md:p-12 flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-64 shrink-0 space-y-4">
              <div className="w-full aspect-[2/3] rounded-xl bg-gray-800 animate-pulse" />
            </div>
            <div className="flex-1 space-y-4">
              <div className="h-10 bg-gray-800 rounded animate-pulse w-2/3" />
              <div className="h-4 bg-gray-800 rounded animate-pulse w-1/2" />
              <div className="h-24 bg-gray-800 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !drama) {
    return (
      <div className="max-w-[1600px] mx-auto p-4 md:p-6 flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400 font-medium mb-2">Drama not found</p>
          <Link to="/" className="text-blue-500 hover:underline text-sm">Go back home</Link>
        </div>
      </div>
    );
  }

  const genreNames = drama.genres.map(g => g.name).join(', ');
  const metaDesc = drama.description
    ? `Watch ${drama.title} online free with English subtitles. ${drama.description.slice(0, 110).trim()}… Stream full episodes on DramaIlie.`
    : `Watch ${drama.title} online free with English subtitles.${genreNames ? ` ${genreNames}.` : ''} All episodes streaming free on DramaIlie.`;

  const seoKeywords = [
    drama.title,
    drama.otherName,
    `watch ${drama.title} online`,
    `${drama.title} english sub`,
    `${drama.title} free streaming`,
    genreNames,
    drama.country ? `${drama.country} drama` : '',
  ].filter(Boolean).join(', ');

  const tvSeriesJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TVSeries',
    name: drama.title,
    alternateName: drama.otherName,
    description: drama.description,
    image: drama.image || FALLBACK_IMAGE,
    url: `https://dramailie.com/show/${id}`,
    genre: drama.genres.map(g => g.name),
    countryOfOrigin: drama.country,
    datePublished: drama.released,
    director: drama.director ? { '@type': 'Person', name: drama.director } : undefined,
    numberOfEpisodes: drama.episodeList.length,
  };

  const firstGenre = drama.genres[0];
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://dramailie.com' },
      ...(firstGenre ? [{ '@type': 'ListItem', position: 2, name: firstGenre.name, item: `https://dramailie.com/genre/${firstGenre.id}` }] : []),
      { '@type': 'ListItem', position: firstGenre ? 3 : 2, name: drama.title },
    ],
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 md:p-6 space-y-8">
      <SEOHead
        title={`Watch ${drama.title}${drama.released ? ` (${drama.released})` : ''} Online Free – English Sub`}
        description={metaDesc}
        keywords={seoKeywords}
        image={drama.image}
        url={location.pathname}
        type="video.other"
        jsonLd={[tvSeriesJsonLd, breadcrumbJsonLd]}
      />
      {/* Hero Section */}
      <div className="relative w-full rounded-2xl overflow-hidden bg-gray-900">
        <img
          src={drama.image || FALLBACK_IMAGE}
          alt={drama.title}
          className="absolute inset-0 w-full h-full object-cover opacity-30"
          onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/80 to-transparent" />

        <div className="relative z-10 p-6 md:p-12 flex flex-col md:flex-row gap-8">
          {/* Left: Poster & Actions */}
          <div className="w-full md:w-64 shrink-0 space-y-4">
            <img
              src={drama.image || FALLBACK_IMAGE}
              alt={drama.title}
              width={256}
              height={384}
              className="w-full aspect-[2/3] object-cover rounded-xl shadow-2xl border-2 border-white/10"
              onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
              decoding="async"
            />
            <div className="flex gap-2">
              {firstEpisodeId && (
                <Link
                  to={`/watch/${firstEpisodeId}`}
                  className="flex-1 py-3 bg-white text-gray-900 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
                >
                  <Play className="w-5 h-5 fill-current" /> WATCH NOW
                </Link>
              )}
              <button className="w-12 h-12 bg-white/10 hover:bg-white/20 text-white rounded-lg flex items-center justify-center transition-colors shrink-0">
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {/* Metadata */}
            <div className="bg-white/5 rounded-xl p-4 text-sm space-y-3 border border-white/10 backdrop-blur-sm">
              {drama.episodes && <div><span className="font-bold block text-white">Episodes</span><span className="text-gray-300">{drama.episodes}</span></div>}
              {drama.duration && <div><span className="font-bold block text-white">Duration</span><span className="text-gray-300">{drama.duration}</span></div>}
              {drama.status && <div><span className="font-bold block text-white">Status</span><span className="text-gray-300">{drama.status}</span></div>}
              {drama.airsOn && <div><span className="font-bold block text-white">Airs On</span><span className="text-gray-300">{drama.airsOn}</span></div>}
              {drama.country && <div><span className="font-bold block text-white">Country</span><span className="text-gray-300">{drama.country}</span></div>}
              {drama.released && <div><span className="font-bold block text-white">Released</span><span className="text-gray-300">{drama.released}</span></div>}
              {drama.contentRating && <div><span className="font-bold block text-white">Rating</span><span className="text-gray-300">{drama.contentRating}</span></div>}
              {drama.director && <div><span className="font-bold block text-white">Director</span><span className="text-gray-300">{drama.director}</span></div>}
              {drama.producer && <div><span className="font-bold block text-white">Studios</span><span className="text-gray-300">{drama.producer}</span></div>}
              {drama.otherName && <div><span className="font-bold block text-white">Also Known As</span><span className="text-gray-300 text-xs">{drama.otherName}</span></div>}
            </div>
          </div>

          {/* Right: Info & Episodes */}
          <div className="flex-1 text-white min-w-0">
            <h1 className="text-4xl md:text-5xl font-black mb-4 drop-shadow-md">{drama.title}</h1>

            <div className="flex flex-wrap gap-2 mb-6">
              {drama.released && <span className="px-3 py-1 bg-blue-600 rounded text-xs font-bold">{drama.released}</span>}
              {drama.status && <span className="px-3 py-1 bg-blue-600 rounded text-xs font-bold">{drama.status}</span>}
              {drama.country && <span className="px-3 py-1 bg-blue-600 rounded text-xs font-bold">{drama.country}</span>}
              {drama.genres.map(g => (
                <Link key={g.id} to={`/genre/${g.id}`} className="px-3 py-1 bg-teal-500 hover:bg-teal-400 rounded text-xs font-bold transition-colors">{g.name}</Link>
              ))}
            </div>

            <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-8 max-w-4xl">{drama.description}</p>

            {/* Episodes Section */}
            <div className="bg-white/5 rounded-xl p-4 md:p-6 backdrop-blur-sm border border-white/10">
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <h2 className="text-2xl font-bold bg-white/10 px-6 py-2 rounded-full text-center flex-1">
                  Episodes ({drama.episodeList.length})
                </h2>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <div className="relative flex-1 min-w-[120px]">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Filter episodes..."
                    className="w-full bg-white/10 border border-white/20 rounded-md py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400"
                  />
                </div>
              </div>

              {drama.episodeList.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">No episodes available yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
                  {[...drama.episodeList].reverse().map((ep, idx) => {
                    const epNum = drama.episodeList.length - idx;
                    const epTitle = ep.title.replace(drama.title, '').replace('Episode', 'Ep').trim() || `Episode ${epNum}`;
                    return (
                      <Link
                        to={`/watch/${ep.episodeId}`}
                        key={ep.episodeId}
                        className="flex gap-3 p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors group items-center"
                      >
                        <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded bg-white/10 border border-white/5 group-hover:bg-white/20 transition-colors flex items-center justify-center">
                          <Play className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-current opacity-80 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
                          <h4 className="text-sm font-bold truncate group-hover:text-blue-400 transition-colors">{epTitle}</h4>
                          <div className="text-[10px] text-gray-400 font-medium mt-1 flex items-center gap-2">
                            <span>{ep.date}</span>
                            <span className="px-1 py-0.5 bg-white/10 rounded text-[10px]">{ep.type}</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Ad placeholder */}
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1">
          <div className="w-full h-24 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center border border-gray-200 dark:border-gray-700">
            <span className="text-lg font-light text-gray-400 dark:text-gray-600">Advertisement</span>
          </div>
        </div>
      </div>
    </div>
  );
}
