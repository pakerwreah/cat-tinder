import { Application } from '@/components/Application';
import { SplashManager } from '@/components/SplashManager';

export default function RootLayout() {
  return (
    <SplashManager>
      <Application />
    </SplashManager>
  );
}
