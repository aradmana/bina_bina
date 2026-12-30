// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { startAttempt } from '../src/logic/attempt';
import { saveCurrentAttempt } from '../src/storage';
import { App } from '../src/ui/App';
import { context } from './helpers';

beforeEach(() => {
  // jsdom does not implement modal dialogs
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  localStorage.clear();
  window.location.hash = '';
});
afterEach(cleanup);

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

it('explains the rules before a simulation starts', () => {
  render(<App />);
  fireEvent.click(button('לסימולציה'));
  expect(screen.getByText('לפני שמתחילים')).toBeTruthy();
  expect(window.location.hash).toBe('');
});

it('explains the exam structure from a button', () => {
  render(<App />);
  fireEvent.click(button('מבנה המבחן'));
  expect(screen.getAllByRole('row')).toHaveLength(1 + 6); // header + core sections
  fireEvent.click(button('הבנתי'));
  expect(screen.queryByRole('table')).toBeNull();
});

it('opens practice from the second card', () => {
  render(<App />);
  fireEvent.click(button('לבחירת נושא'));
  expect(window.location.hash).toBe('#/practice');
});

it('offers to continue an active simulation and keeps practice closed', () => {
  saveCurrentAttempt(startAttempt('a', Date.now(), context()));
  render(<App />);
  expect(button('לבחירת נושא').disabled).toBe(true);
  expect(button('ביטול הסימולציה')).toBeTruthy();
  fireEvent.click(button('המשך'));
  expect(window.location.hash).toBe('#/exam');
});
