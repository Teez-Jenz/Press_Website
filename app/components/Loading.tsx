export function Loading({ rows = 3 }: { rows?: number }) {
  return (
    <div className="loading-wrap" aria-label="Loading..." aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton skeleton-img" />
          <div className="skeleton-body">
            <div className="skeleton skeleton-badge" />
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-meta" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LoadingHero() {
  return (
    <div className="skeleton-hero" aria-label="Loading featured article..." aria-busy="true">
      <div className="skeleton-hero__img skeleton" />
      <div className="skeleton-hero__body">
        <div className="skeleton skeleton-badge" />
        <div className="skeleton skeleton-title lg" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-meta" />
      </div>
    </div>
  );
}
