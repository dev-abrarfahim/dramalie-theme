/**
 * Layout Component
 *
 * Main layout wrapper for the entire application.
 * Includes:
 * - Header with logo, navigation, search, and theme toggle
 * - Search functionality with autocomplete suggestions
 * - Dark/light theme management
 * - Mobile‑responsive navigation and search overlay
 * - PWA install prompt
 * - Outlet for rendering child routes
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Search, User, MessageSquare, Menu, Moon, Sun, Monitor, X } from 'lucide-react';
import { search, FALLBACK_IMAGE } from '../services/api';
import Logo from './Logo';
import InstallPrompt from './InstallPrompt';

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export default function Layout() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('dramailie_dark') === 'true';
    }
    return false;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<{ title: string; id: string; image: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const navigate = useNavigate();
  const debouncedQuery = useDebounce(searchQuery, 400);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('dramailie_dark', String(isDarkMode));
  }, [isDarkMode]);

  useEffect(() => {
    if (!debouncedQuery.trim()) { setSuggestions([]); return; }
    let cancelled = false;
    setSuggestionsLoading(true);
    search(debouncedQuery)
      .then(data => {
        if (!cancelled) { setSuggestions(data.slice(0, 6)); setSuggestionsLoading(false); }
      })
      .catch(() => { if (!cancelled) { setSuggestionsLoading(false); } });
    return () => { cancelled = true; };
  }, [debouncedQuery]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen && mobileInputRef.current) {
      mobileInputRef.current.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileSearchOpen(false);
        setShowSuggestions(false);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileSearchOpen]);

  const handleSearchSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
      setMobileSearchOpen(false);
    }
  }, [searchQuery, navigate]);

  const handleSuggestionClick = useCallback((id: string) => {
    navigate(`/show/${id}`);
    setShowSuggestions(false);
    setMobileSearchOpen(false);
    setSearchQuery('');
  }, [navigate]);

  const openMobileSearch = useCallback(() => {
    setMobileSearchOpen(true);
  }, []);

  const closeMobileSearch = useCallback(() => {
    setMobileSearchOpen(false);
    setSearchQuery('');
    setSuggestions([]);
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f4f5] dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans flex flex-col transition-colors duration-200 overflow-x-hidden">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 shadow-sm dark:shadow-gray-800/50 h-16 flex items-center px-4 md:px-6 justify-between transition-colors duration-200">
        <div className="flex items-center gap-3">
          <button className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md" aria-label="Menu">
            <Menu className="w-5 h-5" />
          </button>
          <Logo />
        </div>

        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 max-w-2xl mx-8 relative" ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className="w-full">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-gray-400 dark:text-gray-500" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
              onFocus={() => { if (searchQuery) setShowSuggestions(true); }}
              placeholder="Search Drama"
              className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-md py-2 pl-10 pr-24 focus:ring-2 focus:ring-blue-500 outline-none text-sm dark:text-gray-200 dark:placeholder-gray-500 transition-colors"
            />
            <div className="absolute inset-y-0 right-2 flex items-center gap-2">
              <button type="submit" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-gray-500 dark:text-gray-400">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Desktop Suggestions Dropdown */}
          {showSuggestions && searchQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50 max-h-80 overflow-y-auto">
              {suggestionsLoading ? (
                <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">Searching...</div>
              ) : suggestions.length === 0 ? (
                <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">No results found</div>
              ) : (
                <>
                  {suggestions.map(s => (
                    <button
                      key={s.id}
                      onMouseDown={() => handleSuggestionClick(s.id)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                    >
                      <img
                        src={s.image || FALLBACK_IMAGE}
                        alt={s.title}
                        className="w-9 h-12 object-cover rounded shrink-0 bg-gray-200 dark:bg-gray-700"
                        onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                      />
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200 line-clamp-2">{s.title}</span>
                    </button>
                  ))}
                  <button
                    onMouseDown={() => { navigate(`/search?q=${encodeURIComponent(searchQuery)}`); setShowSuggestions(false); }}
                    className="w-full p-3 text-center text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium border-t border-gray-100 dark:border-gray-800 transition-colors"
                  >
                    See all results for "{searchQuery}"
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Mobile Search Button */}
          <button
            onClick={openMobileSearch}
            className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md text-gray-600 dark:text-gray-300 transition-colors"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md text-gray-600 dark:text-gray-300 transition-colors"
            title="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button className="hidden sm:block p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md text-gray-600 dark:text-gray-300 transition-colors">
            <MessageSquare className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors">
            <User className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && (
        <div className="fixed inset-0 z-[60] bg-white dark:bg-gray-900 flex flex-col md:hidden">
          {/* Search Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <form onSubmit={handleSearchSubmit} className="flex-1 relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-gray-400 dark:text-gray-500" />
              </div>
              <input
                ref={mobileInputRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSearchSubmit(e as unknown as React.FormEvent); }}
                placeholder="Search dramas, movies..."
                className="w-full bg-gray-100 dark:bg-gray-800 rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:text-gray-200 dark:placeholder-gray-500 transition-colors"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
            </form>
            <button
              onClick={closeMobileSearch}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md text-gray-600 dark:text-gray-300 transition-colors shrink-0"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Results */}
          <div className="flex-1 overflow-y-auto">
            {!searchQuery.trim() ? (
              <div className="flex flex-col items-center justify-center h-48 gap-2">
                <Search className="w-12 h-12 text-gray-300 dark:text-gray-700" />
                <p className="text-sm text-gray-500 dark:text-gray-400">Type to search dramas</p>
              </div>
            ) : suggestionsLoading ? (
              <div className="space-y-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800 animate-pulse">
                    <div className="w-10 h-14 rounded bg-gray-200 dark:bg-gray-800 shrink-0" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded flex-1" />
                  </div>
                ))}
              </div>
            ) : suggestions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 gap-2">
                <p className="text-sm text-gray-500 dark:text-gray-400">No results for "{searchQuery}"</p>
                <button
                  onClick={handleSearchSubmit as unknown as React.MouseEventHandler}
                  className="text-sm text-blue-600 dark:text-blue-400 font-medium"
                >
                  Search all results
                </button>
              </div>
            ) : (
              <>
                {suggestions.map(s => (
                  <button
                    key={s.id}
                    onClick={() => handleSuggestionClick(s.id)}
                    className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 active:bg-gray-100 dark:active:bg-gray-800 transition-colors border-b border-gray-100 dark:border-gray-800 text-left"
                  >
                    <img
                      src={s.image || FALLBACK_IMAGE}
                      alt={s.title}
                      width={40}
                      height={56}
                      className="w-10 h-14 object-cover rounded shrink-0 bg-gray-200 dark:bg-gray-700"
                      onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200 line-clamp-2">{s.title}</span>
                  </button>
                ))}
                <button
                  onClick={() => {
                    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
                    setMobileSearchOpen(false);
                  }}
                  className="w-full p-4 text-center text-sm text-blue-600 dark:text-blue-400 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 active:bg-gray-100 transition-colors"
                >
                  See all results for "{searchQuery}"
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-12 py-6 px-4 md:px-6 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-1 shrink-0">
              <Logo size="lg" />
              <p className="text-[10px] text-gray-400 dark:text-gray-500 pl-0.5">Free Asian Drama Streaming</p>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md">
              This website does not retain any files on its server. Rather, it solely provides links to media content hosted by third-party services.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-sm text-gray-600 dark:text-gray-400 font-medium">
            <Link to="/most-popular" className="hover:text-gray-900 dark:hover:text-gray-200">Trending</Link>
            <Link to="/recently-added" className="hover:text-gray-900 dark:hover:text-gray-200">Recent</Link>
            <Link to="/search" className="hover:text-gray-900 dark:hover:text-gray-200">Search</Link>
            <Link to="/popular-ongoing" className="hover:text-gray-900 dark:hover:text-gray-200">Ongoing</Link>
            <a href="#" className="hover:text-gray-900 dark:hover:text-gray-200">Schedule</a>
            <a href="#" className="hover:text-gray-900 dark:hover:text-gray-200">Donate &lt;3</a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap justify-center items-center gap-2 text-xs text-gray-500 dark:text-gray-400 text-center">
            <span>© This Website Created With Love By Dramalie</span>
            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-[10px] font-mono">v1.8.58</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-gray-100 dark:bg-gray-800 rounded-md p-1">
              <button onClick={() => setIsDarkMode(false)} className={`p-1.5 rounded-md ${!isDarkMode ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-600 dark:text-gray-200' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}><Sun className="w-4 h-4" /></button>
              <button onClick={() => setIsDarkMode(true)} className={`p-1.5 rounded-md ${isDarkMode ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-600 dark:text-gray-200' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}><Moon className="w-4 h-4" /></button>
              <button className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"><Monitor className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      </footer>

      <InstallPrompt />
    </div>
  );
}
