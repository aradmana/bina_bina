import { useCallback, useEffect, useState } from 'react';
import { loadHistory, loadSettings, saveSettings } from '../storage';
import { Home } from './Home';
import { Practice } from './Practice';
import { Results } from './Results';
import { Simulation } from './Simulation';
import { useExam } from './useExam';
import { navigate, useRoute } from './useRoute';

const prefersDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;

export function App() {
  const [screen, id] = useRoute();
  const [settings, setSettings] = useState(() => loadSettings(prefersDark()));

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.textSize = String(settings.textSize);
  }, [settings]);

  // Open the results only if the user is in the exam; from other screens they stay put.
  const onFinished = useCallback((attemptId: string) => {
    if (window.location.hash === '#/exam') navigate(`results/${attemptId}`);
  }, []);
  const exam = useExam(onFinished);
  const settingsProps = { settings, onSettings: setSettings };

  if (screen === 'exam' && exam.attempt) {
    return <Simulation attempt={exam.attempt} exam={exam} {...settingsProps} />;
  }
  // Practice reveals answers, so it is closed while a simulation is running.
  if (screen === 'practice' && !exam.attempt) return <Practice {...settingsProps} />;
  if (screen === 'results') {
    const attempt = loadHistory().find((a) => a.id === id);
    if (attempt) return <Results attempt={attempt} {...settingsProps} />;
  }
  return <Home exam={exam} {...settingsProps} />;
}
