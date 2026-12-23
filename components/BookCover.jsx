function Motif({ motif }) {
  if (motif === 'waves') {
    return (
      <svg viewBox="0 0 220 220" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="152" cy="54" r="24" fill="currentColor" fillOpacity="0.16" />
        <circle cx="152" cy="54" r="17" fill="currentColor" fillOpacity="0.82" stroke="none" />
        <circle cx="152" cy="54" r="27" opacity="0.4" />
        <circle cx="46" cy="36" r="1.6" fill="currentColor" stroke="none" opacity="0.7" />
        <circle cx="74" cy="58" r="1.2" fill="currentColor" stroke="none" opacity="0.55" />
        <circle cx="190" cy="30" r="1.4" fill="currentColor" stroke="none" opacity="0.6" />
        <circle cx="30" cy="74" r="1.1" fill="currentColor" stroke="none" opacity="0.45" />
        <path d="M-6 104c24-20 42-20 66 0s42 20 66 0 42-20 66 0 42 20 66 0" strokeWidth="1.35" />
        <path d="M-6 122c24-20 42-20 66 0s42 20 66 0 42-20 66 0 42 20 66 0" opacity="0.86" />
        <path d="M-6 140c24-20 42-20 66 0s42 20 66 0 42-20 66 0 42 20 66 0" opacity="0.68" />
        <path d="M-6 158c24-20 42-20 66 0s42 20 66 0 42-20 66 0 42 20 66 0" opacity="0.5" />
        <path d="M-6 176c24-20 42-20 66 0s42 20 66 0 42-20 66 0 42 20 66 0" opacity="0.34" />
        <path d="M10 186h200" opacity="0.25" />
        <path d="M28 100c8-9 18-12 29-11M60 118c7-8 15-11 25-11M96 102c7-8 16-11 25-10M132 120c8-8 17-11 27-10" opacity="0.55" />
      </svg>
    );
  }
  if (motif === 'branches') {
    return (
      <svg viewBox="0 0 220 220" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="110" cy="96" r="62" fill="currentColor" fillOpacity="0.08" stroke="none" />
        <circle cx="110" cy="138" r="4.6" fill="currentColor" stroke="none" />
        <circle cx="110" cy="138" r="10" opacity="0.35" />
        <path d="M110 208V138" strokeWidth="1.6" />
        <path d="M110 138 66 96M110 138l46-44M110 138l-34 18M110 138l36 16M110 138V78" />
        <path d="M66 96 44 58M66 96l26-18M66 96l-14-32M156 94l24-40M156 94l-4-38M156 94l-30-16M110 78l-18-26M110 78l22-26" opacity="0.86" />
        <path d="M76 156l-22-14M146 154l22-12M44 58l-10-18M44 58l18-14M92 78l-14-20M80 56l-6-16M180 54l6-18M152 56l12-18M92 60l14-16M132 52l-4-16" opacity="0.4" strokeDasharray="2 4" />
        <circle cx="44" cy="58" r="4.6" fill="currentColor" stroke="none" />
        <circle cx="180" cy="54" r="4.8" fill="currentColor" stroke="none" />
        <circle cx="92" cy="78" r="4.2" fill="currentColor" stroke="none" />
        <circle cx="152" cy="56" r="4.2" fill="currentColor" stroke="none" />
        <circle cx="66" cy="96" r="3.2" fill="currentColor" stroke="none" />
        <circle cx="156" cy="94" r="3.2" fill="currentColor" stroke="none" />
        <circle cx="110" cy="78" r="3.6" fill="currentColor" stroke="none" />
        <circle cx="80" cy="56" r="2.4" fill="currentColor" stroke="none" opacity="0.8" />
        <circle cx="136" cy="52" r="2.4" fill="currentColor" stroke="none" opacity="0.8" />
        <circle cx="186" cy="36" r="2" fill="currentColor" stroke="none" opacity="0.7" />
        <circle cx="34" cy="40" r="2" fill="currentColor" stroke="none" opacity="0.7" />
        <circle cx="110" cy="52" r="2" fill="currentColor" stroke="none" opacity="0.6" />
        <path d="M36 190h148" opacity="0.35" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 220" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="110" cy="74" r="50" fill="currentColor" fillOpacity="0.07" stroke="none" />
      <circle cx="110" cy="74" r="56" opacity="0.34" />
      <circle cx="110" cy="74" r="47" opacity="0.2" />
      <circle cx="110" cy="74" r="34" opacity="0.12" />
      <path d="M110 200v-68" strokeWidth="2.8" />
      <path d="M84 200c0-14 4-22 10-30M136 200c0-14-4-22-10-30M70 200c2-10 8-17 16-22M150 200c-2-10-8-17-16-22M60 200h100" />
      <path d="M110 138c-16-18-38-26-60-29M110 134c16-19 38-27 60-30M110 146c-12-15-26-22-42-26M110 146c12-15 26-22 42-26M110 158c17-11 31-15 47-16M110 158c-17-11-31-15-47-16" />
      <path d="M50 109c-8-10-9-23-2-35M70 78c-3-12 2-22 13-29M94 64c-1-12 5-22 16-28M112 46c9-10 22-14 36-11M148 76c12-3 21 4 26 14M158 104c9 4 14 11 15 21" opacity="0.78" />
      <circle cx="45" cy="70" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="86" cy="44" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="150" cy="33" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="176" cy="94" r="2.2" fill="currentColor" stroke="none" />
      <path d="M86 190c0-7 4-12 10-16M134 190c0-7-4-12-10-16" opacity="0.7" />
      <path d="M92 132c7 3 12 3 19 0M100 148c5 2 10 2 15 0M103 118c5 2 10 2 14 0" opacity="0.45" />
    </svg>
  );
}

export default function BookCover({ book, className = '' }) {
  const style = {
    '--cover': book.cover_color || '#762B3B',
    '--accent': book.accent_color || '#D8B36A',
  };
  return (
    <div className={`book-cover motif-${book.motif || 'baobab'} ${className}`} style={style}>
      {book.cover_url ? (
        <img src={book.cover_url} alt={`Cover of ${book.title}`} draggable="false" />
      ) : (
        <>
          <span className="cover-cloth" aria-hidden="true" />
          <span className="cover-spine-line" aria-hidden="true" />
          <span className="cover-frame cover-frame-outer" aria-hidden="true" />
          <span className="cover-frame cover-frame-inner" aria-hidden="true" />
          <div className="cover-art" aria-hidden="true">
            <Motif motif={book.motif} />
          </div>
          <div className="cover-type">
            <span className="cover-author">{book.author || 'Kassim Rugamba'}</span>
            <strong className="cover-title">{book.title}</strong>
            <span className="cover-subtitle">{book.subtitle}</span>
          </div>
          <span className="cover-imprint" aria-hidden="true">KR</span>
        </>
      )}
    </div>
  );
}
