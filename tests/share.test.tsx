// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ShareButton } from '../src/ui/ShareButton';

const define = (name: string, value: unknown) =>
  Object.defineProperty(navigator, name, { value, configurable: true });
const url = window.location.origin + window.location.pathname;

afterEach(() => {
  cleanup();
  define('share', undefined);
  define('clipboard', undefined);
});

it('uses the share sheet when there is one', () => {
  const share = vi.fn().mockResolvedValue(undefined);
  define('share', share);
  render(<ShareButton />);
  fireEvent.click(screen.getByRole('button'));
  expect(share).toHaveBeenCalledWith(expect.objectContaining({ url }));
});

it('copies the link otherwise', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  define('clipboard', { writeText });
  render(<ShareButton />);
  fireEvent.click(screen.getByRole('button'));
  expect(await screen.findByText('הקישור הועתק')).toBeTruthy();
  expect(writeText).toHaveBeenCalledWith(url);
});

it('shows the link when copying is not possible', async () => {
  render(<ShareButton />);
  fireEvent.click(screen.getByRole('button'));
  expect(await screen.findByText(url)).toBeTruthy();
});
