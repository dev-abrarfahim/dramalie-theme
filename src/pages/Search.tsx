import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, AlertCircle } from 'lucide-react';
import { useSearchQuery } from '../hooks/useQueries';
import { SkeletonShowCard } from '../components/SkeletonCard';
import ShowCard from '../components/ShowCard';
import SEOHead from '../components/SEOHead';

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(q);
  const debouncedQ = useDebounce(q, 300);

  const { data: results, isFetching: loading, isError: error } = useSearchQuery(debouncedQ);

  useEffect(() => {
    setInputValue(q);
  }, [q]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) setSearchParams({ q: inputValue.trim() });
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 md:p-6 space-y-8">
      <SEOHead
        title={q ? `Search results for "${q}"` : 'Search Dramas & Shows'}
        description={q ? `Search results for "${q}" on DramaIlie. Find Asian dramas, movies, and shows.` : 'Search thousands of Asian dramas, Korean shows, Chinese series, and more on DramaIlie.'}
        url={q ? `/search?q=${encodeURIComponent(q)}` : '/search'}
        noIndex={!!q}
      />
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold dark:text-white mb-6 text-center">Search Dramas</h1>
        <form onSubmit={handleSubmit} className="relative">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <SearchIcon className="w-5 h-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Search for dramas, movies..."
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl py-4 pl-12 pr-24 focus:ring-2 focus:ring-blue-500 outline-none text-base dark:text-gray-200 dark:placeholder-gray-500 shadow-sm transition-all"
            autoFocus
          />
          <button
            type="submit"
            className="absolute inset-y-2 right-2 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-colors text-sm"
          >
            Search
          </button>
        </form>
      </div>

      {q && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold dark:text-white">
              {loading ? 'Searching...' : `Results for "${q}"`}
              {!loading && results && results.length > 0 && (
                <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">({results.length} found)</span>
              )}
            </h2>
          </div>

          {error ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <AlertCircle className="w-12 h-12 text-red-500" />
              <p className="text-gray-600 dark:text-gray-400">Failed to fetch results.</p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => <SkeletonShowCard key={i} />)}
            </div>
          ) : !results || results.length === 0 ? (
            <div className="text-center py-20">
              <SearchIcon className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">No results found for "{q}"</p>
              <p className="text-gray-400 dark:text-gray-600 text-sm mt-2">Try different keywords or check your spelling.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {results.map(show => (
                <ShowCard
                  key={show.id}
                  id={show.id}
                  title={show.title}
                  image={show.image}
                  type={show.type}
                  year={show.year}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {!q && (
        <div className="text-center py-20">
          <SearchIcon className="w-20 h-20 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">Start typing to search</p>
          <p className="text-gray-400 dark:text-gray-600 text-sm mt-2">Search for your favorite dramas, movies and more.</p>
        </div>
      )}
    </div>
  );
}
