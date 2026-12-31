import { useEffect, useRef, useState } from 'react';
import { BLANK } from '../data/schema';
import type { Passage, Question } from '../logic/types';

const supported = 'speechSynthesis' in window;

export function questionToSpeech(question: Question): string {
  const text = question.text.replace(BLANK, 'blank');
  const options = question.options.map((option, i) => `${i + 1}. ${option.replace(/\.$/, '')}.`);
  return [text, ...options].join('\n');
}

export function passageToSpeech(passage: Passage): string {
  return [`${passage.title}.`, ...passage.paragraphs].join('\n');
}

/** Reads the selected text if there is any, otherwise the given text. A second tap stops. */
export function ReadAloudButton({ text, hebrew = false }: { text: string; hebrew?: boolean }) {
  const [speaking, setSpeaking] = useState(false);
  const selection = useRef('');

  // Stop when the question changes or the screen closes.
  useEffect(() => {
    if (!supported) return;
    return () => {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    };
  }, [text]);

  if (!supported) return null;

  const toggle = () => {
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    // Chrome may cut off long utterances, so queue short pieces.
    const pieces = (selection.current || text).split(/\n|(?<=[.?!])\s+(?=[A-Z"])/).filter(Boolean);
    selection.current = '';
    // Some browser voices need the internet. Without it, use one that is installed on the device.
    const offlineVoice = navigator.onLine
      ? undefined
      : window.speechSynthesis.getVoices().find((v) => v.localService && v.lang.startsWith('en'));
    pieces.forEach((piece, i) => {
      const utterance = new SpeechSynthesisUtterance(piece);
      utterance.lang = 'en-US';
      if (offlineVoice) utterance.voice = offlineVoice;
      if (i === pieces.length - 1) {
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
      }
      window.speechSynthesis.speak(utterance);
    });
    setSpeaking(true);
  };

  const [playLabel, stopLabel] = hebrew ? ['השמעה', 'עצירה'] : ['Read aloud', 'Stop'];
  return (
    <button
      type="button"
      className="button small"
      dir={hebrew ? 'rtl' : 'ltr'}
      title={hebrew ? undefined : 'Reads the selected text, or everything if nothing is selected'}
      // Remember the selection before the tap clears it.
      onPointerDown={() => {
        selection.current = window.getSelection()?.toString().trim() ?? '';
      }}
      onMouseDown={(event) => event.preventDefault()}
      onClick={toggle}
    >
      {speaking ? `■ ${stopLabel}` : `🔊 ${playLabel}`}
    </button>
  );
}
