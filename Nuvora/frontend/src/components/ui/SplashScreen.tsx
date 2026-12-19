import { useEffect, useState } from 'react';
import { Logo } from './Logo';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fadeAt = prefersReduced ? 200 : 1100;
    const doneAt = prefersReduced ? 300 : 1500;

    const t1 = window.setTimeout(() => setIsFadingOut(true), fadeAt);
    const t2 = window.setTimeout(onComplete, doneAt);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <div className={`nuvora-splash-overlay ${isFadingOut ? 'fade-out' : ''}`}>
      <div className="nuvora-splash-content">
        <div className="nuvora-splash-logo-wrapper">
          <Logo />
        </div>
        <div className="nuvora-splash-spinner" aria-hidden="true" />
      </div>
    </div>
  );
}
