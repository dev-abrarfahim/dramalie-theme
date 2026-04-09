/**
 * ShowCard Component
 *
 * A reusable card component for displaying drama/show items with image, title, and metadata.
 * Used across the app for listing shows, episodes, and search results.
 *
 * Features:
 * - Responsive image with hover effects
 * - Fallback image on error
 * - Display of type, year, episode count, and rating badges
 * - Clickable link to show details page
 */
import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Play, List, Star } from 'lucide-react';
import { FALLBACK_IMAGE } from '../services/api';

interface ShowCardProps {
  id: string;
  title: string;
  image: string;
  type?: string;
  year?: string;
  episode?: string;
  rating?: string | number;
  linkPrefix?: string;
}

const ShowCard = memo(function ShowCard({ id, title, image, type, year, episode, rating, linkPrefix = '/show' }: ShowCardProps) {
  return (
    <Link to={`${linkPrefix}/${id}`} className="group cursor-pointer flex flex-col">
      <div className="relative aspect-[3/4] rounded-lg overflow-hidden mb-2 bg-gray-200 dark:bg-gray-800">
        <img
          src={image || FALLBACK_IMAGE}
          alt={title}
          width={300}
          height={400}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <Play className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
        </div>
        {type && (
          <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-black/70 text-white text-[10px] font-bold rounded">
            {type}
          </div>
        )}
      </div>
      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1 flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0"></span>
        {title}
      </h3>
      <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-bold text-gray-500 dark:text-gray-400 mt-auto">
        {year && <span className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-800 rounded">{year}</span>}
        {episode && (
          <span className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-800 rounded flex items-center gap-0.5">
            <List className="w-3 h-3" /> {episode}
          </span>
        )}
        {rating && (
          <span className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-800 rounded flex items-center gap-0.5">
            <Star className="w-3 h-3" /> {rating}
          </span>
        )}
      </div>
    </Link>
  );
});

export default ShowCard;
