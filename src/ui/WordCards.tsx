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

/** Flashcards: a tap shows the translation, two buttons mark the word and move on. */
export function WordCards({ title, startDeck, marks, onMark, backTo, nextUnit, ...settings }: Props) {
  const [deck, setDeck] = useState(startDeck);
  // Continue from the first word without a mark. A finished unit starts over.
  const [index, setIndex] = useState(() =>
    Math.max(deck.findIndex((w) => marks[w.text] === undefined), 0),
  );
  const [flipped, setFlipped] = useState(false);
  /** True after "did not know" on a closed card: the translation stays until the next tap. */
  const [learning, setLearning] = useState(false);
  const word: Word | undefined = deck[index];
  const missed = deck.filter((w) => marks[w.text] === false);

  const show = (newIndex: number) => {
    setIndex(newIndex);
    setFlipped(false);
    setLearning(false);
  };
  const mark = (known: boolean) => {
    onMark(word.text, known);
    if (known || flipped) {
      show(index + 1);
    } else {
      setFlipped(true);
      setLearning(true);
    }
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
          <button
            type="button"
            className="word-card"
            onClick={() => (learning ? show(index + 1) : setFlipped(!flipped))}
          >
            <span className="word" dir="ltr" lang="en">
              {word.text}
            </span>
            {flipped ? (
              <span className="meaning">{word.meaning}</span>
            ) : (
              <span className="muted">לחיצה לתרגום</span>
            )}
          </button>
          <div className="card-tools">
            <button
              type="button"
              className="button small"
              disabled={index === 0}
              onClick={() => show(index - 1)}
            >
              למילה הקודמת
            </button>
            <ReadAloudButton text={word.text} hebrew />
          </div>
          <div className="mark-buttons">
            {learning ? (
              <button type="button" className="button primary" onClick={() => show(index + 1)}>
                למילה הבאה
              </button>
            ) : (
              <>
                <button type="button" className="button primary" onClick={() => mark(true)}>
                  יודע/ת
                </button>
                <button type="button" className="button" onClick={() => mark(false)}>
                  לא יודע/ת
                </button>
              </>
            )}
          </div>
        </>
      )}

      {!word && (
        <section className="card">
          <h2 role="status">
            {deck.length === 0
              ? 'אין כרגע מילים לתרגול'
              : `מוכרות לך ${deck.length - missed.length} מתוך ${deck.length} מילים`}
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
                  show(0);
                }}
              >
                לתרגל אותן עכשיו
              </button>
            </>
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
