import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { Play, SkipForward, SkipBack, LightbulbOff, Flag, Share2, Plus, Eye, List, X, Search, AlertCircle } from 'lucide-react';
import { useStreamQuery, useDramaDetailsQuery } from '../hooks/useQueries';
import { FALLBACK_IMAGE, getDramaIdFromEpisodeId, getEpisodeNumber, cleanDescription } from '../services/api';
import SEOHead from '../components/SEOHead';
import Toast from '../components/Toast';

const WATCH_HISTORY_KEY = 'dramalie_watch_history';

function cleanTitle(title: string): string {
  return title.replace(/\s*\|.*$/i, '').trim();
}

function addToHistory(item: { title: string; image: string; episodeId: string; episode: string; type: string; time: string }) {
  try {
    const history = JSON.parse(localStorage.getItem(WATCH_HISTORY_KEY) || '[]');
    const filtered = history.filter((h: { episodeId: string }) => h.episodeId !== item.episodeId);
    filtered.unshift(item);
    localStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(filtered.slice(0, 20)));
  } catch {}
}

export default function Watch() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [lightsOff, setLightsOff] = useState(false);
  const [activeServer, setActiveServer] = useState(0);
  const [epFilter, setEpFilter] = useState('');
  const [autoNext, setAutoNext] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const dramaId = getDramaIdFromEpisodeId(id!);
  const currentEpNum = getEpisodeNumber(id!);

  const { data: stream, isPending: streamLoading, isError: streamError } = useStreamQuery(id!);
  const { data: drama, isPending: dramaLoading } = useDramaDetailsQuery(dramaId);

  const episodeList = drama?.episodeList || [];
  const sortedEpisodes = [...episodeList].reverse();
  const filteredEps = epFilter
    ? sortedEpisodes.filter(ep =>
        ep.title.toLowerCase().includes(epFilter.toLowerCase()) ||
        ep.episodeId.toLowerCase().includes(epFilter.toLowerCase())
      )
    : sortedEpisodes;

  const currentIndex = sortedEpisodes.findIndex(ep => ep.episodeId === id);
  const prevEp = currentIndex > 0 ? sortedEpisodes[currentIndex - 1] : null;
  const nextEp = currentIndex < sortedEpisodes.length - 1 ? sortedEpisodes[currentIndex + 1] : null;

  useEffect(() => {
    if (stream && drama) {
      addToHistory({
        title: drama.title,
        image: drama.image || stream.meta.image,
        episodeId: id!,
        episode: `EP ${currentEpNum}`,
        type: 'SUB',
        time: 'Just now',
      });
      window.dispatchEvent(new Event('storage'));
    }
  }, [stream, drama, id, currentEpNum]);

  const iframeUrl = stream?.servers?.[activeServer]?.url || stream?.iframeUrl || '';

  const episodeTitle = stream?.title ? cleanTitle(stream.title) : `Episode ${currentEpNum}`;
  const watchTitle = drama
    ? `Watch ${drama.title} Episode ${currentEpNum} Online Free`
    : `Watch ${episodeTitle} Online Free`;
  const watchDesc = drama
    ? `Watch ${drama.title} Episode ${currentEpNum} online free with English subtitles on Dramalie. Stream the latest episodes of ${drama.title} in HD.`
    : `Watch Episode ${currentEpNum} online free with English subtitles on Dramalie.`;
  const watchImage = drama?.image || stream?.meta?.image;

  const seoKeywords = drama
    ? `watch ${drama.title} episode ${currentEpNum}, ${drama.title} eng sub, ${drama.title} free streaming, kdrama episode, asian drama online`
    : undefined;

  const videoJsonLd = drama ? {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: watchTitle,
    description: watchDesc,
    thumbnailUrl: watchImage || FALLBACK_IMAGE,
    uploadDate: stream?.meta?.datePublished,
    duration: stream?.meta?.duration,
    embedUrl: stream?.iframeUrl,
    partOfSeries: {
      '@type': 'TVSeries',
      name: drama.title,
      url: `https://dramalie.com/show/${dramaId}`,
    },
  } : undefined;

  const breadcrumbJsonLd = drama ? {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://dramalie.com' },
      { '@type': 'ListItem', position: 2, name: drama.title, item: `https://dramalie.com/show/${dramaId}` },
      { '@type': 'ListItem', position: 3, name: `Episode ${currentEpNum}` },
    ],
  } : undefined;

  const jsonLd = videoJsonLd && breadcrumbJsonLd
    ? [videoJsonLd, breadcrumbJsonLd]
    : videoJsonLd ?? undefined;

  const handlePrev = useCallback(() => {
    if (prevEp) navigate(`/watch/${prevEp.episodeId}`);
  }, [prevEp, navigate]);

  const handleNext = useCallback(() => {
    if (nextEp) navigate(`/watch/${nextEp.episodeId}`);
  }, [nextEp, navigate]);

  /** Copy current URL to clipboard and show a toast notification */
  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        // Fallback for older browsers / non-HTTPS
        const el = document.createElement('textarea');
        el.value = url;
        el.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      // Optional: brief haptic feedback on mobile
      if (navigator.vibrate) navigator.vibrate(40);
      // Show toast, then auto-hide after 2.5 s
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    } catch {
      // Silently fail — clipboard permission denied, etc.
    }
  }, []);

  return (
    <div className={`max-w-[1600px] mx-auto p-4 md:p-6 transition-colors ${lightsOff ? 'bg-black' : ''}`}>
      <SEOHead
        title={watchTitle}
        description={watchDesc}
        keywords={seoKeywords}
        image={watchImage}
        url={location.pathname}
        type="video.other"
        jsonLd={jsonLd}
      />
      {lightsOff && (
        <div
          className="fixed inset-0 bg-black/85 z-40 cursor-pointer"
          onClick={() => setLightsOff(false)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-50">
        {/* Left Column: Video & Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video Player — 16:9 responsive wrapper, overflow clipped */}
          <div className="w-full bg-black rounded-xl overflow-hidden relative" style={{ paddingTop: '56.25%' }}>
            {streamLoading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
              </div>
            ) : streamError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2">
                <AlertCircle className="w-10 h-10 text-red-400" />
                <p className="text-sm text-gray-300">Failed to load stream.</p>
              </div>
            ) : iframeUrl ? (
              <iframe
                src={iframeUrl}
                className="absolute inset-0 w-full h-full border-0 outline-none"
                allow="fullscreen; autoplay; encrypted-media"
                title={stream?.title ? cleanTitle(stream.title) : 'Video Player'}
                style={{ pointerEvents: 'auto' }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Play className="w-16 h-16 text-white/50 fill-current" />
              </div>
            )}
          </div>

          {/* Servers */}
          {stream?.servers && stream.servers.length > 1 && (
            <div className="flex flex-wrap gap-2 text-xs font-medium">
              <span className="text-gray-500 dark:text-gray-400 flex items-center">Servers:</span>
              {stream.servers.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setActiveServer(i)}
                  className={`px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors ${i === activeServer ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}

          {/* Video Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
            <button
              onClick={() => setAutoNext(!autoNext)}
              className={`px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors ${autoNext ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
            >
              <div className={`w-2 h-2 rounded-sm ${autoNext ? 'bg-blue-500' : 'bg-gray-400 dark:bg-gray-500'}`} /> Auto Next
            </button>
            <button
              onClick={handlePrev}
              disabled={!prevEp}
              className="px-3 py-1.5 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SkipBack className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              onClick={handleNext}
              disabled={!nextEp}
              className="px-3 py-1.5 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SkipForward className="w-3.5 h-3.5" /> Next
            </button>
            <button
              onClick={() => setLightsOff(!lightsOff)}
              className={`px-3 py-1.5 rounded flex items-center gap-1.5 ml-auto transition-colors ${lightsOff ? 'bg-gray-800 text-white' : 'bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
            >
              <LightbulbOff className="w-3.5 h-3.5" /> {lightsOff ? 'Lights On' : 'Lights Off'}
            </button>
          </div>

          {/* Episode Title & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {stream?.title ? cleanTitle(stream.title) : `Episode ${currentEpNum}`}
              </h1>
              {stream?.meta?.datePublished && (
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs text-gray-500 dark:text-gray-400 font-medium">
                  {new Date(stream.meta.datePublished).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' })}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 flex items-center gap-1 text-sm font-medium">
                <Flag className="w-4 h-4" /> Report
              </button>
              <button
                onClick={handleShare}
                className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300 flex items-center gap-1 text-sm font-medium"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>
          </div>

          {stream?.meta?.description && (
            <p className="text-sm text-gray-600 dark:text-gray-300">{cleanDescription(stream.meta.description)}</p>
          )}

          {/* Show Info Card */}
          {dramaLoading ? (
            <div className="flex flex-col sm:flex-row gap-6 bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 animate-pulse">
              <div className="w-full sm:w-48 shrink-0 aspect-[3/4] rounded-lg bg-gray-200 dark:bg-gray-800" />
              <div className="flex-1 space-y-3 py-2">
                <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
                <div className="h-20 bg-gray-200 dark:bg-gray-800 rounded" />
              </div>
            </div>
          ) : drama ? (
            <div className="flex flex-col sm:flex-row gap-6 bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800">
              <div className="w-full sm:w-48 shrink-0 space-y-2">
                <img
                  src={drama.image || FALLBACK_IMAGE}
                  alt={drama.title}
                  width={192}
                  height={256}
                  className="w-full aspect-[3/4] object-cover rounded-lg bg-gray-100 dark:bg-gray-800"
                  onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                  loading="lazy"
                  decoding="async"
                />
                <Link
                  to={`/show/${dramaId}`}
                  className="w-full py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-sm font-bold flex items-center justify-center gap-2 transition-colors dark:text-white"
                >
                  DETAILS <Plus className="w-4 h-4" />
                </Link>
              </div>
              <div className="flex-1">
                <Link to={`/show/${dramaId}`} className="text-2xl font-bold text-gray-900 dark:text-white mb-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors block">{drama.title}</Link>

                <div className="flex flex-wrap gap-2 mb-4">
                  {drama.genres.map(g => (
                    <Link key={g.id} to={`/genre/${g.id}`} className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded text-xs font-medium hover:bg-blue-100 transition-colors">{g.name}</Link>
                  ))}
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800 line-clamp-4">
                  {drama.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-sm">
                  {drama.episodes && <div className="flex justify-between sm:justify-start sm:gap-2"><span className="text-gray-500 dark:text-gray-400">Episodes:</span> <span className="font-medium dark:text-gray-200">{drama.episodes}</span></div>}
                  {drama.duration && <div className="flex justify-between sm:justify-start sm:gap-2"><span className="text-gray-500 dark:text-gray-400">Duration:</span> <span className="font-medium dark:text-gray-200">{drama.duration}</span></div>}
                  {drama.status && <div className="flex justify-between sm:justify-start sm:gap-2"><span className="text-gray-500 dark:text-gray-400">Status:</span> <span className="font-medium dark:text-gray-200">{drama.status}</span></div>}
                  {drama.country && <div className="flex justify-between sm:justify-start sm:gap-2"><span className="text-gray-500 dark:text-gray-400">Country:</span> <span className="font-medium dark:text-gray-200">{drama.country}</span></div>}
                  {drama.released && <div className="flex justify-between sm:justify-start sm:gap-2"><span className="text-gray-500 dark:text-gray-400">Year:</span> <span className="font-medium dark:text-gray-200">{drama.released}</span></div>}
                  {drama.director && <div className="flex justify-between sm:justify-start sm:gap-2"><span className="text-gray-500 dark:text-gray-400">Director:</span> <span className="font-medium dark:text-gray-200">{drama.director}</span></div>}
                  {drama.producer && <div className="flex justify-between sm:justify-start sm:gap-2"><span className="text-gray-500 dark:text-gray-400">Studios:</span> <span className="font-medium dark:text-gray-200">{drama.producer}</span></div>}
                  {drama.airsOn && <div className="flex justify-between sm:justify-start sm:gap-2"><span className="text-gray-500 dark:text-gray-400">Airs On:</span> <span className="font-medium dark:text-gray-200">{drama.airsOn}</span></div>}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right Column: Episode List */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="p-3 border-b border-gray-200 dark:border-gray-800 flex flex-wrap gap-2 items-center">
              <span className="text-sm font-bold dark:text-white shrink-0">
                {dramaLoading ? '...' : `Episodes (${episodeList.length})`}
              </span>
              <div className="relative flex-1 min-w-[120px]">
                <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Filter episodes..."
                  value={epFilter}
                  onChange={e => setEpFilter(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md py-1.5 pl-8 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:text-white dark:placeholder-gray-500"
                />
              </div>
              <button className="p-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-400 shrink-0"><Eye className="w-4 h-4" /></button>
              <button className="p-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-gray-600 dark:text-gray-400 shrink-0"><List className="w-4 h-4" /></button>
            </div>

            <div className="max-h-[600px] overflow-y-auto">
              {dramaLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex gap-3 p-3 border-b border-gray-100 dark:border-gray-800 animate-pulse">
                    <div className="w-12 h-12 shrink-0 rounded bg-gray-200 dark:bg-gray-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                      <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
                    </div>
                  </div>
                ))
              ) : filteredEps.length === 0 ? (
                <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">No episodes found.</div>
              ) : (
                filteredEps.map((ep, idx) => {
                  const epNum = sortedEpisodes.indexOf(ep) + 1;
                  const isActive = ep.episodeId === id;
                  const epTitle = ep.title.replace(drama?.title || '', '').replace('Episode', 'Ep').trim() || `Episode ${epNum}`;
                  return (
                    <Link
                      to={`/watch/${ep.episodeId}`}
                      key={ep.episodeId}
                      className={`flex gap-3 p-3 border-b border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group items-center ${isActive ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}
                    >
                      <div className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded border transition-colors flex items-center justify-center ${isActive ? 'bg-blue-100 dark:bg-blue-900/40 border-blue-200 dark:border-blue-800/50' : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 group-hover:bg-gray-200 dark:group-hover:bg-gray-700'}`}>
                        <Play className={`w-5 h-5 sm:w-6 sm:h-6 fill-current transition-colors ${isActive ? 'text-blue-500 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200'}`} />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
                        <h4 className={`text-sm font-bold truncate transition-colors ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-gray-200 group-hover:text-blue-600 dark:group-hover:text-blue-400'}`}>{epTitle}</h4>
                        <div className="text-[10px] text-gray-400 dark:text-gray-500 font-medium mt-1 flex items-center gap-1">
                          {ep.date}
                          <span className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">{ep.type}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Ad */}
          <div className="w-full aspect-[4/3] bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center border border-gray-200 dark:border-gray-700">
            <span className="text-4xl font-light text-gray-400 dark:text-gray-600">Advertisement</span>
          </div>
        </div>
      </div>

      {/* Floating toast notification — fixed, no layout shift */}
      <Toast message="Link copied to clipboard!" show={showToast} />
    </div>
  );
}
