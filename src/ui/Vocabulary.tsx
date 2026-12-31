import { useState } from 'react';
import { WORD_LEVELS, WORDS, type Word } from '../data/words';
import { splitIntoUnits, UNIT_SIZE, type WordMarks } from '../logic/vocabulary';
import { loadWordMarks, saveWordMarks } from '../storage';
import { SettingsButton, type SettingsProps } from './SettingsButton';
import { WordCards } from './WordCards';
import { navigate } from './useRoute';

const LEVEL_NAMES = ['קל מאוד', 'קל', 'בינוני', 'קשה', 'קשה מאוד'];

const missedIn = (words: Word[], marks: WordMarks) => words.filter((w) => marks[w.text] === false);
const markedIn = (words: Word[], marks: WordMarks) =>
  words.filter((w) => marks[w.text] !== undefined).length;

/** A random round of words that the user did not know. */
const reviewRound = (words: Word[], marks: WordMarks): Word[] =>
  missedIn(words, marks)
    .map((word) => ({ word, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, UNIT_SIZE)
    .map(({ word }) => word);

interface Props extends SettingsProps {
  /** Level number, or "review" for the missed words of all levels. */
  part?: string;
  /** Unit number, or "review" for the missed words of the level. */
  subPart?: string;
}

/**
 * #/vocabulary          levels
 * #/vocabulary/2        units of level 2
 * #/vocabulary/2/5      cards of unit 5
 * #/vocabulary/review   cards of missed words (also #/vocabulary/2/review)
 */
export function Vocabulary({ part, subPart, ...settingsProps }: Props) {
  const [marks, setMarks] = useState(loadWordMarks);
  const onMark = (word: string, known: boolean) => {
    const updated = { ...marks, [word]: known };
    setMarks(updated);
    saveWordMarks(updated);
  };
  const cardProps = { marks, onMark, ...settingsProps };

  if (part === 'review') {
    return (
      <WordCards
        key="review"
        title="מילים לתרגול"
        startDeck={() => reviewRound(WORDS, marks)}
        backTo="vocabulary"
        {...cardProps}
      />
    );
  }

  const level = Number(part);
  const words = WORD_LEVELS[level - 1];
  if (!words) return <LevelList marks={marks} {...settingsProps} />;

  if (subPart === 'review') {
    return (
      <WordCards
        key={`${level}-review`}
        title={`רמה ${level} · מילים לתרגול`}
        startDeck={() => reviewRound(words, marks)}
        backTo={`vocabulary/${level}`}
        {...cardProps}
      />
    );
  }

  const units = splitIntoUnits(words);
  const unit = Number(subPart);
  if (units[unit - 1]) {
    return (
      <WordCards
        key={`${level}-${unit}`}
        title={`רמה ${level} · יחידה ${unit}`}
        startDeck={() => units[unit - 1]}
        backTo={`vocabulary/${level}`}
        nextUnit={unit < units.length ? `vocabulary/${level}/${unit + 1}` : undefined}
        {...cardProps}
      />
    );
  }

  const missed = missedIn(words, marks).length;
  return (
    <div className="page">
      <header className="page-header">
        <button type="button" className="button" onClick={() => navigate('vocabulary')}>
          → לכל הרמות
        </button>
        <SettingsButton {...settingsProps} />
      </header>
      <h1>
        רמה {level} · {LEVEL_NAMES[level - 1]}
      </h1>
      <p className="muted">
        בכל יחידה עד {UNIT_SIZE} מילים. יחידה שהושלמה נצבעת בירוק.
      </p>
      {missed > 0 && (
        <button
          type="button"
          className="button primary wide"
          onClick={() => navigate(`vocabulary/${level}/review`)}
        >
          תרגול המילים שעדיין לא מוכרות ({missed})
        </button>
      )}
      <nav className="card units" aria-label="יחידות">
        {units.map((unitWords, i) => {
          const marked = markedIn(unitWords, marks);
          const state = marked === unitWords.length ? 'finished' : marked > 0 ? 'started' : '';
          const label = { finished: 'הושלמה', started: 'בתהליך', '': 'חדשה' }[state];
          return (
            <a
              key={i}
              className={`button ${state}`}
              href={`#/vocabulary/${level}/${i + 1}`}
              aria-label={`יחידה ${i + 1}, ${label}`}
            >
              {i + 1}
            </a>
          );
        })}
      </nav>
    </div>
  );
}

function LevelList({ marks, ...settingsProps }: SettingsProps & { marks: WordMarks }) {
  const missed = missedIn(WORDS, marks).length;
  return (
    <div className="page">
      <header className="page-header">
        <button type="button" className="button" onClick={() => navigate('')}>
          → לדף הבית
        </button>
        <SettingsButton {...settingsProps} />
      </header>
      <h1>אוצר מילים</h1>
      <p className="muted">עוברים על המילים ומסמנים אילו מהן מוכרות לך. השאר נשמרות לתרגול נוסף.</p>
      {missed > 0 && (
        <button
          type="button"
          className="button primary wide"
          onClick={() => navigate('vocabulary/review')}
        >
          תרגול המילים שעדיין לא מוכרות ({missed})
        </button>
      )}
      <ul className="level-list">
        {WORD_LEVELS.map((words, i) => {
          const known = words.filter((w) => marks[w.text] === true).length;
          return (
            <li key={i}>
              <a className="level-link" href={`#/vocabulary/${i + 1}`}>
                <strong>
                  רמה {i + 1} · {LEVEL_NAMES[i]}
                </strong>
                <span className="muted">
                  מוכרות: {known} מתוך {words.length.toLocaleString()}
                </span>
                <progress value={known} max={words.length} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
