import { expect, type Page } from '@playwright/test';
import { gameByVideo, readCache, type Game } from './seed';

// Semantic UI search dropdown: type, then click the exact option.
export async function pickOption(page: Page, text: string) {
  const box = page.getByRole('combobox').first();
  await box.click();
  await box.getByRole('textbox').fill(text);
  await box.getByRole('option', { name: text, exact: true }).first().click();
}

export async function currentGame(page: Page, selector: string): Promise<Game> {
  const frame = page.locator(selector);
  await expect(frame).toHaveAttribute('src', /youtube\.com\/embed\/[\w-]{11}/, { timeout: 30_000 });
  return gameByVideo((await frame.getAttribute('src'))!);
}

export function otherGame(game: Game): Game {
  return readCache().find((g) => g.game !== game.game && !g.game.startsWith(game.game) && !game.game.startsWith(g.game))!;
}
