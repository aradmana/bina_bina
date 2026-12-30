import { useEffect, useState } from 'react';

/** Minimal hash routing: "#/results/42" -> ["results", "42"]. Works on any static host. */
const parse = () => window.location.hash.replace(/^#\/?/, '').split('/');

export function navigate(path: string): void {
  window.location.hash = `/${path}`;
}

export function useRoute(): string[] {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
