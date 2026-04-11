/**
 * Main application component defining the routing structure.
 * Uses React Router v7 with lazy loading for code splitting.
 * All routes are nested under the Layout component which provides
 * header, navigation, and footer.
 */
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';

const Home = lazy(() => import('./pages/Home'));
const Watch = lazy(() => import('./pages/Watch'));
const ShowDetails = lazy(() => import('./pages/ShowDetails'));
const Listing = lazy(() => import('./pages/Listing'));
const Search = lazy(() => import('./pages/Search'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="watch/:id" element={<Watch />} />
            <Route path="show/:id" element={<ShowDetails />} />
            <Route path="most-popular" element={<Listing type="most-popular" />} />
            <Route path="popular-ongoing" element={<Listing type="popular-ongoing" />} />
            <Route path="recently-added" element={<Listing type="recently-added" />} />
            <Route path="genre/:slug" element={<Listing type="genre" />} />
            <Route path="country/:slug" element={<Listing type="country" />} />
            <Route path="search" element={<Search />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
