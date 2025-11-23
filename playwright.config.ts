import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Общее имя набора тестов (можно поменять)
  name: 'avito-tech-internship-e2e',

  // Где лежат тесты
  testDir: './tests',

  // Глобальный таймаут на один тест (можно увеличить)
  timeout: 30 * 1000, // 30 секунд

  // Параллельный запуск тестов
  fullyParallel: true,

  // Если true — упадёт вся серия, если случайно оставил test.only
  forbidOnly: !!process.env.CI,

  // Повторный прогон упавших тестов
  retries: process.env.CI ? 2 : 0,

  // Количество воркеров (параллельных процессов)
  workers: process.env.CI ? 2 : undefined,

  // Репортёры (что выводить по результатам)
  reporter: [
    ['list'],                   // красивый вывод в консоли
    ['html', { open: 'never' }],// html-отчёт в папке playwright-report
  ],

  // Настройки по умолчанию для всех тестов
  use: {
    // Базовый URL для page.goto()
    baseURL: 'https://avito-tech-internship-psi.vercel.app',

    // По умолчанию запускаем в headless-режиме (для CI)
    headless: true,

    // Скриншоты только при падениях
    screenshot: 'only-on-failure',

    // Видео можно подключить при отладке
    // video: 'on-first-retry',

    // Трассировка (полезно для дебага)
    trace: 'on-first-retry',
  },

  // Настройка проектов — какие браузеры гоним
  projects: [
    {
      name: 'Chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
