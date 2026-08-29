import { BestsellersBookShowcase } from '@designcodeio/threeui';
import '@designcodeio/threeui/style.css';

export function LandingPageBestsellersViewer() {
  return (
    <BestsellersBookShowcase
      className="h-full w-full"
      headingFont="iowan-old-style"
      bodyFont="iowan-old-style"
      headingWeight="500"
      bodyWeight="400"
      primaryColor="#c3a47b"
      headingSize={325}
      bodySize={17}
      headingLetterSpacing={-0.085}
    />
  );
}
