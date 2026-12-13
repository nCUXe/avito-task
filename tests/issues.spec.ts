import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 6 }).first()).toBeVisible();
});

test('TC2 — карточка показывает название выбранной задачи', async ({ page }) => {
  const task = page.getByRole('heading', { level: 6 }).first();
  const title = await task.innerText();
  await task.click();
  await expect(page.getByRole('textbox', { name: 'Название' })).toHaveValue(title);
});

test('TC3 — поиск по названию скрывает неподходящие задачи', async ({ page }) => {
  const tasks = page.getByRole('heading', { level: 6 });
  const title = await tasks.first().innerText();
  const other = (await tasks.allTextContents()).find(text => !text.includes(title));
  expect(other, 'В списке нужна ещё одна задача с другим названием').toBeTruthy();
  await page.getByRole('textbox', { name: 'Поиск' }).fill(title);
  await expect(tasks.filter({ hasText: title }).first()).toBeVisible();
  await expect(tasks.filter({ hasText: other! })).toHaveCount(0);
});

test('TC4 — переход из списка проектов на доску', async ({ page }) => {
  await page.getByRole('link', { name: 'Проекты' }).click();
  await page.getByText('Перейти к доске').first().click();
  for (const name of ['To Do', 'In Progress', 'Done']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
});

test('TC5 — пустая выдача и восстановление списка', async ({ page }) => {
  const search = page.getByRole('textbox', { name: 'Поиск' });
  const tasks = page.getByRole('heading', { level: 6 });
  const title = await tasks.first().innerText();
  await search.fill('qa-no-such-task-' + Date.now());
  await expect(page.getByText('Задачи не найдены')).toBeVisible();
  await expect(tasks).toHaveCount(0);
  await search.clear();
  await expect(tasks.first()).toHaveText(title);
});
