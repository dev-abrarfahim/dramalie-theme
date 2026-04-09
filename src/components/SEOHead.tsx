/// <reference types="vite/client" />
import { Helmet } from 'react-helmet-async';

const SITE_NAME = 'DramaIlie';
const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://dramailie.com';
const DEFAULT_IMAGE = 'https://dramailie.com/android-icon-192x192.png';
const DEFAULT_DESC = 'Watch Korean dramas, Chinese series, Thai shows, and Asian movies online free with English subtitles. New episodes added daily on DramaIlie.';

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'video.other' | 'article';
  noIndex?: boolean;
  canonical?: string;
  jsonLd?: object | object[];
  prev?: string;
  next?: string;
  keywords?: string;
}

export default function SEOHead({
  title,
  description = DEFAULT_DESC,
  image = DEFAULT_IMAGE,
  url,
  type = 'website',
  noIndex = false,
  canonical,
  jsonLd,
  prev,
  next,
  keywords,
}: SEOHeadProps) {
  const fullTitle = title
    ? `${title} | ${SITE_NAME}`
    : `${SITE_NAME} – Watch Korean Dramas & Asian Series Free`;
  const fullUrl = url ? `${SITE_URL}${url}` : SITE_URL;
  const canonicalUrl = canonical ? `${SITE_URL}${canonical}` : fullUrl;
  const ogImage = image && image.startsWith('http') ? image : DEFAULT_IMAGE;

  const ldArray = jsonLd
    ? Array.isArray(jsonLd) ? jsonLd : [jsonLd]
    : [];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      )}
      <link rel="canonical" href={canonicalUrl} />
      {prev && <link rel="prev" href={`${SITE_URL}${prev}`} />}
      {next && <link rel="next" href={`${SITE_URL}${next}`} />}

      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:site_name" content={SITE_NAME} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {ldArray.map((ld, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(ld)}
        </script>
      ))}
    </Helmet>
  );
}
