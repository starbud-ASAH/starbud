interface PageHeroProps {
  title: string;
  description: string;
}

export function PageHero({ title, description }: PageHeroProps) {
  return (
    <header className="gallery-hero">
      <div className="gallery-hero-copy">
        <h1>{title}</h1>
        <p className="gallery-hero-description">{description}</p>
      </div>
      <svg
        className="gallery-hero-wave"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 8C170 62 350 72 535 40C710 10 840 12 1010 35C1185 60 1300 42 1440 0V120H0V8Z" />
      </svg>
    </header>
  );
}
