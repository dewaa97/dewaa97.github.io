import { CompleteShelfLandingPage } from '@designcodeio/threeui';
import '@designcodeio/threeui/style.css';

export function LandingPageShelfViewer() {
  return (
    <CompleteShelfLandingPage
      className="h-full w-full"
      headingFont="iowan-old-style"
      bodyFont="inter"
      headingWeight="400"
      bodyWeight="400"
      primaryColor="#c87046"
      headingSize={60}
      bodySize={12}
      headingLetterSpacing={-0.055}
    />
  );
}
