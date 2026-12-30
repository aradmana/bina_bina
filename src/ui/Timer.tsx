import { useEffect, useState } from 'react';
import { remainingMs } from '../logic/attempt';
import type { SectionState } from '../logic/types';
import { formatDuration } from './labels';

interface Props {
  section: SectionState;
  hidden: boolean;
  onToggle: () => void;
}

/** Display only. Expiry itself is handled in useExam. */
export function Timer({ section, hidden, onToggle }: Props) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  const remaining = remainingMs(section, now);
  return (
    <button
      type="button"
      className={`timer ${remaining <= 60_000 && !hidden ? 'low' : ''}`}
      aria-label={hidden ? 'Show timer' : `${formatDuration(remaining)} left. Hide timer`}
      onClick={onToggle}
    >
      {hidden ? 'Show time' : formatDuration(remaining)}
    </button>
  );
}
