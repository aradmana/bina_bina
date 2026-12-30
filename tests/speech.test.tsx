// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

/** jsdom has no speech engine, so record what would be spoken. */
const spoken: { text: string; lang?: string; onend?: () => void }[] = [];
const cancel = vi.fn();
vi.stubGlobal('speechSynthesis', { speak: (u: (typeof spoken)[number]) => spoken.push(u), cancel });
vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
const { ReadAloudButton } = await import('../src/ui/speech');

afterEach(() => {
  cleanup();
  spoken.length = 0;
  vi.restoreAllMocks();
});

it('reads everything in English, sentence by sentence, and resets at the end', () => {
  render(<ReadAloudButton text={'First sentence. Second one?\nThird'} />);
  fireEvent.click(screen.getByRole('button'));
  expect(spoken.map((u) => u.text)).toEqual(['First sentence.', 'Second one?', 'Third']);
  expect(spoken.every((u) => u.lang === 'en-US')).toBe(true);
  expect(screen.getByRole('button').textContent).toContain('Stop');
  act(() => spoken.at(-1)!.onend!());
  expect(screen.getByRole('button').textContent).toContain('Read aloud');
});

it('reads only the selected text when there is a selection', () => {
  vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => ' chosen words ' } as Selection);
  render(<ReadAloudButton text="The whole passage." />);
  fireEvent.pointerDown(screen.getByRole('button'));
  fireEvent.click(screen.getByRole('button'));
  expect(spoken.map((u) => u.text)).toEqual(['chosen words']);
});

it('stops on a second tap', () => {
  render(<ReadAloudButton text="The whole passage." />);
  fireEvent.click(screen.getByRole('button'));
  cancel.mockClear();
  fireEvent.click(screen.getByRole('button'));
  expect(cancel).toHaveBeenCalled();
  expect(spoken).toHaveLength(1);
});
