// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { InstallButton } from '../src/ui/InstallButton';

const NAME = 'הוספה למסך הבית';
const findButton = () => screen.queryByRole('button', { name: NAME });

beforeEach(() => {
  // jsdom does not implement modal dialogs
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const useBrowser = (userAgent: string) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

it('is hidden on a computer that cannot install', () => {
  render(<InstallButton />);
  expect(findButton()).toBeNull();
});

it('installs directly when the browser offers it, then disappears', async () => {
  useBrowser('Android SamsungBrowser');
  render(<InstallButton />);
  const prompt = vi.fn().mockResolvedValue({ outcome: 'accepted' });
  act(() => {
    window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt }));
  });
  await act(async () => fireEvent.click(findButton()!));
  expect(prompt).toHaveBeenCalledOnce();
  expect(findButton()).toBeNull();
});

it('shows the Safari steps on an iPhone', () => {
  useBrowser('iPhone Safari');
  render(<InstallButton />);
  fireEvent.click(findButton()!);
  expect(screen.getByText(/כפתור השיתוף/)).toBeTruthy();
});

it('shows the menu steps on Android without an install prompt', () => {
  useBrowser('Android Firefox');
  render(<InstallButton />);
  fireEvent.click(findButton()!);
  expect(screen.getByText(/תפריט הדפדפן/)).toBeTruthy();
});
