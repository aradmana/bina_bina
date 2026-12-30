import { useState } from 'react';
import { BANK } from '../data/bank';
import { allAnswered, currentSection, findSet } from '../logic/attempt';
import { EXAM_SECTIONS } from '../logic/examConfig';
import type { Attempt } from '../logic/types';
import { Dialog } from './Dialog';
import { TYPE_EN } from './labels';
import { QuestionFooter, QuestionToolbar } from './QuestionNav';
import { SettingsButton, type SettingsProps } from './SettingsButton';
import { SetView } from './SetView';
import { Timer } from './Timer';
import type { Exam } from './useExam';
import { navigate } from './useRoute';

interface Props extends SettingsProps {
  attempt: Attempt;
  exam: Exam;
}

export function Simulation({ attempt, exam, settings, onSettings }: Props) {
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const section = currentSection(attempt);
  const set = findSet(BANK, section.setId)!; // useExam never keeps an attempt with missing sets
  const question = set.questions[section.currentIndex];
  const flagged = section.flagged.includes(question.id);
  const number = attempt.sections.length;
  const isLast = number === EXAM_SECTIONS.length;
  const previous = attempt.sections[number - 2];
  const showExpiredNotice = previous?.expired && Object.keys(section.answers).length === 0;

  return (
    <div className="exam" dir="ltr" lang="en">
      <header className="exam-header">
        <button type="button" className="icon" aria-label="Back to home" onClick={() => navigate('')}>
          ✕
        </button>
        <div className="exam-title">
          <strong>
            Section {number}/{EXAM_SECTIONS.length}
          </strong>
          <span className="muted">{TYPE_EN[section.type]}</span>
        </div>
        <Timer
          section={section}
          hidden={settings.timerHidden}
          onToggle={() => onSettings({ ...settings, timerHidden: !settings.timerHidden })}
        />
        <button
          type="button"
          className="icon"
          aria-label="Instructions"
          onClick={() => setInstructionsOpen(true)}
        >
          ?
        </button>
        <SettingsButton settings={settings} onSettings={onSettings} />
      </header>
      <div className="progress" aria-hidden="true">
        {EXAM_SECTIONS.map((config, i) => (
          <span key={config.id} className={i < number - 1 ? 'done' : i === number - 1 ? 'now' : ''} />
        ))}
      </div>
      <QuestionToolbar
        questions={set.questions}
        current={section.currentIndex}
        answers={section.answers}
        flagged={section.flagged}
        onGoTo={exam.goTo}
      />
      {showExpiredNotice && (
        <p className="notice" role="status">
          Time ran out. Your answers were saved and section {number} has started.
        </p>
      )}

      <SetView
        key={section.configId}
        set={set}
        index={section.currentIndex}
        chosen={section.answers[question.id]}
        onChoose={(option) => exam.answer(question.id, option)}
      />

      <QuestionFooter
        current={section.currentIndex}
        count={set.questions.length}
        onGoTo={exam.goTo}
      >
        <button
          type="button"
          className="button"
          aria-pressed={flagged}
          onClick={() => exam.toggleFlag(question.id)}
        >
          ⚑ Flag
        </button>
        <button
          type="button"
          className="button primary push"
          disabled={!allAnswered(section, set)}
          onClick={exam.nextSection}
        >
          {isLast ? 'Finish' : 'Next Section'}
        </button>
      </QuestionFooter>

      {instructionsOpen && (
        <Dialog title="Instructions" onClose={() => setInstructionsOpen(false)}>
          <p>
            <strong>The clock keeps running while this window is open.</strong>
          </p>
          <ul>
            <li>Every question has one correct answer.</li>
            <li>Within a section you can skip, flag, and change answers.</li>
            <li>“Next Section” opens once every question is answered. You cannot go back.</li>
            <li>When time runs out, your answers are saved and the next section starts.</li>
            <li>Unanswered questions count as wrong, so guess if you are not sure.</li>
          </ul>
          <button
            type="button"
            className="button primary wide"
            onClick={() => setInstructionsOpen(false)}
          >
            Back to the test
          </button>
        </Dialog>
      )}
    </div>
  );
}
