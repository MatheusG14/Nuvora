import { useState, useEffect } from 'react';

const BREAKPOINTS = {
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

export function useBreakpoint(bp: Breakpoint, type: 'min' | 'max' = 'min'): boolean {
  const px = BREAKPOINTS[bp];
  const query = type === 'min' ? `(min-width: ${px}px)` : `(max-width: ${px - 1}px)`;
  return useMediaQuery(query);
}

export function useIsMobile(): boolean {
  return useBreakpoint('md', 'max');
}

export function useIsTablet(): boolean {
  const isMinMd = useBreakpoint('md', 'min');
  const isMaxLg = useBreakpoint('lg', 'max');
  return isMinMd && isMaxLg;
}

export function useIsDesktop(): boolean {
  return useBreakpoint('lg', 'min');
}

export { BREAKPOINTS };
