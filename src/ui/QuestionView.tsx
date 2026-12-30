import { BLANK } from '../data/schema';
import type { Question } from '../logic/types';

interface Props {
  question: Question;
  chosen: number | undefined;
  onChoose?: (option: number) => void;
  /** Shows the correct answer and the Hebrew explanations, and locks the options. */
  reveal?: boolean;
}

export function QuestionView({ question, chosen, onChoose, reveal = false }: Props) {
  return (
    <fieldset className="question" dir="ltr" lang="en">
      <legend>
        <QuestionText question={question} chosen={chosen} />
      </legend>
      {question.options.map((option, i) => (
        <div key={option} className={`option ${reveal ? feedbackClass(question, chosen, i) : ''}`}>
          <label>
            <input
              type="radio"
              name={question.id}
              checked={chosen === i}
              disabled={reveal}
              onChange={() => onChoose?.(i)}
            />
            <span>{option}</span>
            {reveal && i === question.correct && <strong className="mark">✓</strong>}
            {reveal && i === chosen && i !== question.correct && <strong className="mark">✗</strong>}
          </label>
          {reveal && (
            <p className="explanation" dir="rtl" lang="he">
              {i === chosen && <strong>התשובה שלך. </strong>}
              {question.explanation[i]}
            </p>
          )}
        </div>
      ))}
    </fieldset>
  );
}

function feedbackClass(question: Question, chosen: number | undefined, option: number): string {
  if (option === question.correct) return 'correct';
  return option === chosen ? 'wrong' : '';
}

/** In Sentence Completion the chosen answer appears inside the sentence. */
function QuestionText({ question, chosen }: { question: Question; chosen: number | undefined }) {
  if (question.type !== 'sentence-completion') return <>{question.text}</>;
  const [before, after] = question.text.split(BLANK);
  return (
    <>
      {before}
      {chosen === undefined ? (
        <span className="blank" aria-label="blank" />
      ) : (
        <span className="filled">{question.options[chosen]}</span>
      )}
      {after}
    </>
  );
}
