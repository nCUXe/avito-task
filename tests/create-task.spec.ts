import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('banner').getByRole('button', { name: 'Создать задачу' }).click();
  await expect(page.getByRole('heading', { name: 'Создание задачи' })).toBeVisible();
});

test('TC6 — пустую форму отправить нельзя', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Создать', exact: true })).toBeDisabled();
});

test('TC7 — отмена закрывает форму', async ({ page }) => {
  await page.getByRole('textbox', { name: 'Название' }).fill('Черновик');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Создание задачи' })).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Список задач' })).toBeVisible();
});

test('TC1 — заполненная форма отправляет название и описание', async ({ page }) => {
  // Перехватываем запись до отправки на общий стенд.
  await page.route('**/*', async route => {
    if (route.request().method() === 'POST') {
      await route.fulfill({ json: { data: { id: 10001 } } });
    } else {
      await route.continue();
    }
  });
  const title = 'Проверить фильтр';
  const description = 'Выбрать статус задачи';
  await page.getByRole('textbox', { name: 'Название' }).fill(title);
  await page.getByRole('textbox', { name: 'Описание' }).fill(description);
  // На стенде у всех четырёх списков одно доступное имя «Проект».
  const lists = page.getByRole('combobox');
  for (const index of [0, 1, 3]) {
    await lists.nth(index).click();
    await page.getByRole('option').first().click();
  }
  const submitted = page.waitForRequest(req =>
    req.method() === 'POST' && req.url().includes('/tasks'));
  await page.getByRole('button', { name: 'Создать', exact: true }).click();
  expect((await submitted).postDataJSON()).toMatchObject({ title, description });
});
