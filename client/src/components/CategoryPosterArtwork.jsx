import React from 'react';

/**
 * CategoryPosterArtwork
 * Provides a rich, category-tailored visual graphic fallback for events
 * that do not have an uploaded poster image or when image loading fails.
 * Eliminates blank rectangles with high-contrast, Indian pop-culture editorial styling.
 */
const CategoryPosterArtwork = ({ category = 'Music Concert', size = 'card' }) => {
  const getCategoryDetails = (cat) => {
    switch (cat) {
      case 'Music Concert':
        return {
          eyebrow: 'LIVE GIG · SOUND & LIGHTS',
          themeClass: 'art-music',
          bg: '#160B29',
          accent: '#FF1381',
          tag: 'MUSIC CONCERT',
          svg: (
            <svg viewBox="0 0 100 100" width="70%" height="70%" fill="none" stroke="currentColor">
              {/* Retro Sun & Laser Synth Waves */}
              <circle cx="50" cy="50" r="32" fill="#FF1381" opacity="0.3" stroke="#FFB800" strokeWidth="2.5" />
              <line x1="18" y1="50" x2="82" y2="50" stroke="#FFFDF5" strokeWidth="2" />
              <line x1="22" y1="58" x2="78" y2="58" stroke="#FFFDF5" strokeWidth="2" />
              <line x1="28" y1="66" x2="72" y2="66" stroke="#FFFDF5" strokeWidth="2" />
              {/* Electric Guitar Silhouette */}
              <path d="M42,20 L58,20 L54,42 C58,45 62,52 60,60 C58,68 50,72 45,68 C40,72 32,68 30,60 C28,52 32,45 36,42 Z" fill="#FFB800" stroke="#160B29" strokeWidth="2" />
              <circle cx="45" cy="56" r="4" fill="#160B29" />
            </svg>
          )
        };
      case 'Comedy':
        return {
          eyebrow: 'STAND-UP COMEDY SPECIAL',
          themeClass: 'art-comedy',
          bg: '#FFB800',
          accent: '#160B29',
          tag: 'STAND-UP COMEDY',
          svg: (
            <svg viewBox="0 0 100 100" width="70%" height="70%" fill="none" stroke="currentColor">
              {/* Starburst */}
              <polygon points="50,15 58,35 80,38 64,52 68,75 50,62 32,75 36,52 20,38 42,35" fill="#FF1381" stroke="#160B29" strokeWidth="2" />
              {/* Vintage Mic */}
              <rect x="42" y="30" width="16" height="24" rx="8" fill="#FFFDF5" stroke="#160B29" strokeWidth="2" />
              <line x1="42" y1="36" x2="58" y2="36" stroke="#160B29" strokeWidth="1.5" />
              <line x1="42" y1="42" x2="58" y2="42" stroke="#160B29" strokeWidth="1.5" />
              <line x1="50" y1="54" x2="50" y2="80" stroke="#160B29" strokeWidth="3" />
              <ellipse cx="50" cy="80" rx="16" ry="5" fill="#160B29" />
            </svg>
          )
        };
      case 'Theatre':
        return {
          eyebrow: 'STAGE PRODUCTION & DRAMA',
          themeClass: 'art-theatre',
          bg: '#160B29',
          accent: '#FFB800',
          tag: 'GRAND THEATRE',
          svg: (
            <svg viewBox="0 0 100 100" width="70%" height="70%" fill="none" stroke="currentColor">
              {/* Proscenium Arch & Drapes */}
              <path d="M20,85 L20,35 C20,20 35,15 50,15 C65,15 80,20 80,35 L80,85" stroke="#FFB800" strokeWidth="3" />
              <path d="M15,15 L45,15 C35,35 25,55 15,75 Z" fill="#FF1381" stroke="#160B29" strokeWidth="1.5" />
              <path d="M85,15 L55,15 C65,35 75,55 85,75 Z" fill="#FF1381" stroke="#160B29" strokeWidth="1.5" />
              {/* Drama Masks */}
              <circle cx="42" cy="55" r="10" fill="#FFFDF5" stroke="#160B29" strokeWidth="1.5" />
              <path d="M37,58 Q42,65 47,58" stroke="#160B29" strokeWidth="1.5" fill="none" />
              <circle cx="58" cy="62" r="10" fill="#FAF4E6" stroke="#160B29" strokeWidth="1.5" />
              <path d="M53,68 Q58,62 63,68" stroke="#160B29" strokeWidth="1.5" fill="none" />
            </svg>
          )
        };
      case 'Conference':
        return {
          eyebrow: 'TECH PANELS & KEYNOTES',
          themeClass: 'art-conference',
          bg: '#1B2A4A',
          accent: '#05D672',
          tag: 'TECH SUMMIT',
          svg: (
            <svg viewBox="0 0 100 100" width="70%" height="70%" fill="none" stroke="currentColor">
              {/* Isometric Monolith Blocks */}
              <polygon points="50,20 28,32 28,65 50,52" fill="#05D672" stroke="#160B29" strokeWidth="2" />
              <polygon points="50,20 72,32 72,65 50,52" fill="#160B29" stroke="#05D672" strokeWidth="2" />
              <polygon points="50,20 28,32 50,44 72,32" fill="#FFFDF5" stroke="#160B29" strokeWidth="2" />
              {/* Circuit Traces */}
              <polyline points="28,65 18,72 10,72" stroke="#FFB800" strokeWidth="2" />
              <circle cx="10" cy="72" r="3" fill="#FFB800" />
              <polyline points="72,65 82,72 90,72" stroke="#FF1381" strokeWidth="2" />
              <circle cx="90" cy="72" r="3" fill="#FF1381" />
            </svg>
          )
        };
      case 'Sports':
        return {
          eyebrow: 'STADIUM & ARENA CLASH',
          themeClass: 'art-sports',
          bg: '#103622',
          accent: '#FFB800',
          tag: 'SPORTS ARENA',
          svg: (
            <svg viewBox="0 0 100 100" width="70%" height="70%" fill="none" stroke="currentColor">
              {/* Stadium Oval Turf */}
              <ellipse cx="50" cy="60" rx="38" ry="18" fill="#05D672" stroke="#FFFDF5" strokeWidth="2" />
              <ellipse cx="50" cy="60" rx="26" ry="10" stroke="#FFFDF5" strokeWidth="1.5" />
              {/* Floodlight Beams */}
              <polygon points="15,20 40,60 48,60 20,20" fill="#FFFDF5" opacity="0.3" />
              <polygon points="85,20 60,60 52,60 80,20" fill="#FFFDF5" opacity="0.3" />
              {/* Trophy */}
              <path d="M42,32 L58,32 L55,48 C52,54 48,54 45,48 Z" fill="#FFB800" stroke="#160B29" strokeWidth="2" />
              <rect x="47" y="48" width="6" height="8" fill="#FFB800" />
              <polygon points="43,58 57,58 54,54 46,54" fill="#160B29" />
            </svg>
          )
        };
      case 'College Events':
      default:
        return {
          eyebrow: 'CAMPUS ARTS & CULTURE',
          themeClass: 'art-college',
          bg: '#FF1381',
          accent: '#FFB800',
          tag: 'COLLEGE FEST',
          svg: (
            <svg viewBox="0 0 100 100" width="70%" height="70%" fill="none" stroke="currentColor">
              {/* Tilted Paper Sheets */}
              <polygon points="18,22 82,14 76,78 12,86" fill="#FAF4E6" stroke="#160B29" strokeWidth="2" />
              <polygon points="22,26 78,20 72,74 16,80" fill="#FFB800" />
              {/* Cassette Tape */}
              <rect x="25" y="38" width="50" height="30" rx="4" fill="#160B29" stroke="#05D672" strokeWidth="2" />
              <circle cx="38" cy="53" r="5" fill="#FFFDF5" stroke="#FF4D15" strokeWidth="1.5" />
              <circle cx="62" cy="53" r="5" fill="#FFFDF5" stroke="#FF4D15" strokeWidth="1.5" />
              {/* Washi Tape */}
              <polygon points="20,16 38,12 36,24 18,28" fill="#05D672" opacity="0.9" stroke="#160B29" strokeWidth="1" />
            </svg>
          )
        };
    }
  };

  const details = getCategoryDetails(category);

  return (
    <div
      className={`category-poster-art size-${size} ${details.themeClass}`}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: details.bg,
        color: '#FFFDF5',
        position: 'relative',
        padding: '16px',
        textAlign: 'center',
        overflow: 'hidden'
      }}
      aria-hidden="true"
    >
      <div
        className="category-art-motif"
        style={{
          width: size === 'hero' ? '120px' : '80px',
          height: size === 'hero' ? '120px' : '80px',
          display: 'grid',
          placeItems: 'center',
          marginBottom: '10px'
        }}
      >
        {details.svg}
      </div>

      <span
        style={{
          fontFamily: 'var(--font-headline)',
          fontSize: '10.5px',
          fontWeight: 800,
          letterSpacing: '1.2px',
          textTransform: 'uppercase',
          padding: '3px 8px',
          borderRadius: '4px',
          background: details.accent,
          color: details.accent === '#FFB800' || details.accent === '#05D672' ? '#160B29' : '#FFFDF5',
          border: '1.5px solid #160B29',
          boxShadow: '2px 2px 0px #160B29'
        }}
      >
        {details.tag}
      </span>

      <span
        style={{
          fontFamily: 'var(--font-family)',
          fontSize: '9.5px',
          fontWeight: 600,
          letterSpacing: '1px',
          opacity: 0.85,
          marginTop: '6px',
          color: '#FAF4E6'
        }}
      >
        {details.eyebrow}
      </span>
    </div>
  );
};

export default CategoryPosterArtwork;
