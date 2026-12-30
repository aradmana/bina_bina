// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { startAttempt } from '../src/logic/attempt';
import { loadCurrentAttempt, loadHistory, loadSeenSets, saveCurrentAttempt } from '../src/storage';
import { App } from '../src/ui/App';
import { context, MINUTE } from './helpers';

/** A saved attempt plus a fresh render is exactly what a page refresh does. */
beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  saveCurrentAttempt(startAttempt('a', Date.now(), context()));
  window.location.hash = '#/exam';
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const button = (name: RegExp) => screen.getByRole<HTMLButtonElement>('button', { name });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

it('restores answers, flag, position and the running clock after a refresh', () => {
  render(<App />);
  fireEvent.click(button(/^Next question/));
  fireEvent.click(screen.getAllByRole('radio')[2]);
  fireEvent.click(button(/Flag/));
  wait(30_000);
  cleanup();
  wait(30_000); // time passes while the page is closed

  render(<App />);
  expect(button(/^Question 2, answered, flagged/).getAttribute('aria-current')).toBe('step');
  expect(screen.getAllByRole<HTMLInputElement>('radio')[2].checked).toBe(true);
  expect(button(/left. Hide timer/).textContent).toBe('3:00');
});

it('enables Next Section only when everything is answered', () => {
  render(<App />);
  for (let i = 1; i <= 4; i++) {
    expect(button(/Next Section/).disabled).toBe(true);
    fireEvent.click(button(new RegExp(`^Question ${i}`)));
    fireEvent.click(screen.getAllByRole('radio')[0]);
  }
  expect(button(/Next Section/).disabled).toBe(false);
  fireEvent.click(button(/Next Section/));
  expect(screen.getByText('Section 2/6')).toBeTruthy();
});

it('advances by itself when time runs out', () => {
  render(<App />);
  wait(4 * MINUTE + 500);
  expect(screen.getByText('Section 2/6')).toBeTruthy();
  expect(screen.getByText(/Time ran out/)).toBeTruthy();
});

it('archives the attempt and remembers its sets when the exam ends', () => {
  render(<App />);
  wait(39 * MINUTE + 1000);
  expect(loadCurrentAttempt()).toBeNull();
  expect(loadHistory().map((a) => a.id)).toEqual(['a']);
  expect(loadSeenSets()).toHaveLength(6);
});
