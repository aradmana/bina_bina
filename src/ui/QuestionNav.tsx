import type { ReactNode } from 'react';
import type { Question } from '../logic/types';

interface ToolbarProps {
  questions: Question[];
  current: number;
  answers: Record<string, number>;
  flagged?: string[];
  onGoTo: (index: number) => void;
}

/** Numbered buttons showing answered, flagged and current states. */
export function QuestionToolbar({ questions, current, answers, flagged = [], onGoTo }: ToolbarProps) {
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  return (
    <nav className="toolbar" aria-label="Questions">
      {questions.map((q, i) => {
        const answered = answers[q.id] !== undefined;
        const isFlagged = flagged.includes(q.id);
        const state = `${answered ? ', answered' : ', not answered'}${isFlagged ? ', flagged' : ''}`;
        return (
          <button
            key={q.id}
            type="button"
            className={`number ${answered ? 'answered' : ''} ${isFlagged ? 'flagged' : ''}`}
            aria-label={`Question ${i + 1}${state}`}
            aria-current={i === current ? 'step' : undefined}
            onClick={() => onGoTo(i)}
          >
            {i + 1}
          </button>
        );
      })}
      <span className="muted answered-count">
        {answeredCount}/{questions.length} answered
      </span>
    </nav>
  );
}

interface FooterProps {
  current: number;
  count: number;
  onGoTo: (index: number) => void;
  children: ReactNode;
}

/** Previous / next arrows, with screen-specific buttons beside them. */
export function QuestionFooter({ current, count, onGoTo, children }: FooterProps) {
  return (
    <footer className="exam-footer">
      <button
        type="button"
        className="icon"
        aria-label="Previous question"
        disabled={current === 0}
        onClick={() => onGoTo(current - 1)}
      >
        ←
      </button>
      <button
        type="button"
        className="icon"
        aria-label="Next question"
        disabled={current === count - 1}
        onClick={() => onGoTo(current + 1)}
      >
        →
      </button>
      {children}
    </footer>
  );
}
