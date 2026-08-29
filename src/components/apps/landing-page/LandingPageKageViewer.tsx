type LandingPageKageViewerProps = {
  src?: string;
};

export function LandingPageKageViewer({
  src = '/landing-pages/kage.html',
}: LandingPageKageViewerProps) {
  return (
    <iframe
      src={src}
      title="Dewa — Project Manager & AI Builder"
      className="h-full w-full border-0 bg-[#05070a]"
      allow="fullscreen"
    />
  );
}
