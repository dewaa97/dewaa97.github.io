type LandingPageBestsellersViewerProps = {
  src?: string;
};

export function LandingPageBestsellersViewer({
  src = '/landing-pages/bestsellers-book-showcase.html',
}: LandingPageBestsellersViewerProps) {
  return (
    <iframe
      src={src}
      title="Portfolio Field Guides"
      className="h-full w-full border-0 bg-[#1f1b16]"
      allow="fullscreen"
    />
  );
}
