import { useState } from 'react';
import type { Passage, QuestionSet } from '../logic/types';
import { QuestionView } from './QuestionView';
import { passageToSpeech, questionToSpeech, ReadAloudButton } from './speech';

interface Props {
  set: QuestionSet;
  index: number;
  chosen: number | undefined;
  onChoose: (option: number) => void;
  reveal?: boolean;
}

const TASKS = {
  'sentence-completion': 'Choose the word that best completes the sentence.',
  restatement: 'Choose the sentence closest in meaning to the original.',
  reading: 'Answer according to the passage.',
};

/** The current question, with the passage beside it (desktop) or in a tab (phone). */
export function SetView({ set, index, chosen, onChoose, reveal }: Props) {
  const [tab, setTab] = useState<'passage' | 'questions'>('passage');
  const [questionsHidden, setQuestionsHidden] = useState(false);
  const question = set.questions[index];

  // The key resets the scroll position for each new question.
  const questionPane = (
    <div className="pane question-pane" key={question.id}>
      <div className="pane-tools">
        <span className="muted">{TASKS[set.type]}</span>
        <ReadAloudButton text={questionToSpeech(question)} />
      </div>
      <QuestionView question={question} chosen={chosen} onChoose={onChoose} reveal={reveal} />
    </div>
  );
  if (!set.passage) return <main className="set single">{questionPane}</main>;

  return (
    <main className={`set reading show-${tab} ${questionsHidden ? 'questions-hidden' : ''}`}>
      <div className="tabs phone-only">
        <button
          type="button"
          aria-pressed={tab === 'passage'}
          onClick={() => setTab('passage')}
        >
          Passage
        </button>
        <button
          type="button"
          aria-pressed={tab === 'questions'}
          onClick={() => setTab('questions')}
        >
          Questions
        </button>
      </div>
      <PassageView
        passage={set.passage}
        questionsHidden={questionsHidden}
        onToggleQuestions={() => setQuestionsHidden(!questionsHidden)}
      />
      {questionPane}
    </main>
  );
}

interface PassageProps {
  passage: Passage;
  questionsHidden: boolean;
  onToggleQuestions: () => void;
}

function PassageView({ passage, questionsHidden, onToggleQuestions }: PassageProps) {
  return (
    <div className="pane passage-pane" tabIndex={0} aria-label="Passage">
      <div className="pane-tools">
        <button type="button" className="button small desktop-only" onClick={onToggleQuestions}>
          {questionsHidden ? 'Show questions' : 'Hide questions'}
        </button>
        <ReadAloudButton text={passageToSpeech(passage)} />
      </div>
      <PassageText passage={passage} />
    </div>
  );
}

export function PassageText({ passage }: { passage: Passage }) {
  return (
    <article className="passage" dir="ltr" lang="en">
      <h2>{passage.title}</h2>
      {passage.paragraphs.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
    </article>
  );
}
