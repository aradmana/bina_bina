import { useState } from 'react';
import type { Word } from '../data/words';
import type { WordMarks } from '../logic/vocabulary';
import { SettingsButton, type SettingsProps } from './SettingsButton';
import { ReadAloudButton } from './speech';
import { navigate } from './useRoute';

interface Props extends SettingsProps {
  title: string;
  /** Called once: the deck must not change while the user marks its words. */
  startDeck: () => Word[];
  marks: WordMarks;
  onMark: (word: string, known: boolean) => void;
  backTo: string;
  nextUnit?: string;
}

/** Flashcards. Marking a word never changes the card: only "previous" and "next" do that. */
export function WordCards({ title, startDeck, marks, onMark, backTo, nextUnit, ...settings }: Props) {
  const [deck, setDeck] = useState(startDeck);
  const [firstUnmarked] = useState(() => deck.findIndex((w) => marks[w.text] === undefined));
  // Continue from the first word without a mark. A deck that is fully marked starts over.
  const [index, setIndex] = useState(Math.max(firstUnmarked, 0));
  /** The marks shown on the buttons. Starting over hides the old marks until the user answers again. */
  const [answers, setAnswers] = useState<WordMarks>(firstUnmarked === -1 ? {} : marks);
  const [showMeaning, setShowMeaning] = useState(false);
  const word: Word | undefined = deck[index];
  const answer = word && answers[word.text];
  const missed = deck.filter((w) => marks[w.text] === false);
  const unmarked = deck.filter((w) => marks[w.text] === undefined);

  const goTo = (newIndex: number) => {
    setIndex(newIndex);
    setShowMeaning(false);
  };
  const mark = (known: boolean) => {
    onMark(word.text, known);
    setAnswers({ ...answers, [word.text]: known });
    setShowMeaning(true); // so the user can check the answer, and still change it
  };

  return (
    <div className="page cards">
      <header className="page-header">
        <button type="button" className="button" onClick={() => navigate(backTo)}>
          → חזרה
        </button>
        <SettingsButton {...settings} />
      </header>
      <h1>{title}</h1>

      {word && (
        <>
          <progress value={index} max={deck.length} aria-hidden="true" />
          <span className="muted">
            מילה {index + 1} מתוך {deck.length}
          </span>
          {/* The key makes a new element for each word, so the card visibly slides in. */}
          <button
            key={index}
            type="button"
            className="word-card"
            aria-describedby="card-hint"
            onClick={() => setShowMeaning(!showMeaning)}
          >
            <span className="word" dir="ltr" lang="en">
              {word.text}
            </span>
            <span className="meaning">{showMeaning && word.meaning}</span>
          </button>
          <div className="card-tools">
            <span id="card-hint" className="muted">
              {showMeaning ? 'להסתרה לוחצים שוב' : 'לתרגום לוחצים על הכרטיס'}
            </span>
            <ReadAloudButton text={word.text} hebrew />
          </div>
          <div className="mark-buttons">
            <button
              type="button"
              className="button known"
              aria-pressed={answer === true}
              onClick={() => mark(true)}
            >
              יודע/ת
            </button>
            <button
              type="button"
              className="button unknown"
              aria-pressed={answer === false}
              onClick={() => mark(false)}
            >
              לא יודע/ת
            </button>
          </div>
          <nav className="card-nav" aria-label="מעבר בין מילים">
            <button type="button" className="button" disabled={index === 0} onClick={() => goTo(index - 1)}>
              → הקודמת
            </button>
            <button
              type="button"
              className={answer === undefined ? 'button' : 'button primary'}
              onClick={() => goTo(index + 1)}
            >
              {index === deck.length - 1 ? 'לסיכום ←' : 'הבאה ←'}
            </button>
          </nav>
        </>
      )}

      {!word && (
        <section className="card">
          <h2 role="status">
            {deck.length === 0
              ? 'אין כרגע מילים לתרגול'
              : `ידעת ${deck.length - missed.length - unmarked.length} מתוך ${deck.length} מילים`}
          </h2>
          {missed.length > 0 && (
            <>
              <p className="muted">המילים האלה נשמרו לתרגול נוסף:</p>
              <ul className="word-list">
                {missed.map((w) => (
                  <li key={w.text}>
                    <span>{w.meaning}</span>
                    <strong dir="ltr" lang="en">
                      {w.text}
                    </strong>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="button primary wide"
                onClick={() => {
                  setDeck(missed);
                  setAnswers({});
                  goTo(0);
                }}
              >
                לתרגל אותן עכשיו
              </button>
            </>
          )}
          {unmarked.length > 0 && (
            <button
              type="button"
              className="button wide"
              onClick={() => goTo(deck.indexOf(unmarked[0]))}
            >
              חזרה למילים שלא סומנו ({unmarked.length})
            </button>
          )}
          {nextUnit && (
            <button type="button" className="button wide" onClick={() => navigate(nextUnit)}>
              ליחידה הבאה
            </button>
          )}
          <button type="button" className="button wide" onClick={() => navigate(backTo)}>
            סיום
          </button>
        </section>
      )}
    </div>
  );
}
