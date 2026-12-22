const { test, expect } = require('@playwright/test');

test('home opens without fatal JavaScript errors and shows the daily plan first', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('./', { waitUntil: 'networkidle' });
  await expect(page.getByText('План дня', { exact: true })).toBeVisible();
  await expect(page.getByText('Личные задачи', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Доброе утро|Добрый день|Добрый вечер|Доброй ночи/ })).toBeVisible();
  await expect(page.getByText('Не удалось открыть приложение')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});

test('progress and settings navigation work', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  await page.locator('[data-go="progress"]:visible').first().click();
  await expect(page.getByRole('heading', { name: 'Прогресс' })).toBeVisible();

  await page.locator('[data-go="settings"]:visible').first().click();
  await expect(page.getByRole('heading', { name: 'Настройки' })).toBeVisible();
});

test('all ten visual themes are selectable and persist', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  await page.locator('[data-go="settings"]:visible').first().click();
  await page.getByText('Внешний вид и оформление', { exact: true }).click();
  const themeSelect = page.locator('#theme');
  await expect(themeSelect.locator('option')).toHaveCount(10);
  await themeSelect.selectOption('aurora');
  await page.locator('[data-act="save-theme"]').click();
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'aurora');
});


test('official logo is displayed and the English course is absent from the daily plan', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  const logo = page.locator('img.logo:visible').first();
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute('src', 'logo.jpg');
  await expect(page.getByRole('heading', { name: 'Английский язык' })).toHaveCount(0);
  await expect(page.getByText('Первый урок английского', { exact: false })).toHaveCount(0);
});

test('active workout can leave timer, navigate app, return and finish', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  await page.locator('[data-go="sport"]:visible').first().click();
  await page.locator('[data-act="workout"]:visible').first().click();
  await expect(page.locator('[data-act="stop-session"]')).toBeVisible();

  await page.locator('[data-act="pause"]').click();
  await page.locator('[data-go="progress"]:visible').first().click();
  await expect(page.getByRole('heading', { name: 'Прогресс' })).toBeVisible();
  await expect(page.locator('[data-go="session"]:visible')).toContainText('Вернуться к занятию');

  await page.locator('[data-go="session"]:visible').click();
  await expect(page.locator('[data-act="stop-session"]')).toBeVisible();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('[data-act="stop-session"]').click();
  await expect(page.getByText('Занятие завершено и добавлено в историю')).toBeVisible();
  await page.locator('[data-go="progress"]:visible').first().click();
  await expect(page.getByRole('heading', { name: 'История занятий' })).toBeVisible();
  await expect(page.getByText('Всё тело дома', { exact: true })).toBeVisible();
  const workoutMetric = page.locator('.grid3 .card').filter({ hasText: 'Тренировок' }).locator('.metric').first();
  await expect(workoutMetric).toHaveText('1');
});

test('diagnostic report can be downloaded from settings', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  await page.locator('[data-go="settings"]:visible').first().click();
  await page.getByText('Резервные копии и перенос данных', { exact: true }).click();
  const download = page.waitForEvent('download');
  await page.locator('[data-act="diagnostics"]').click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('SELFAURA-diagnostic-report.json');
});

test('recovery notice appears when previous interaction did not complete', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.setItem('SELFAURA_DIAGNOSTICS_V1', JSON.stringify({
      events: [],
      pending: { label: 'Завершить занятие', at: Date.now() - 15000, page: 'session' },
      savedAt: Date.now() - 15000
    }));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByText('В прошлый раз приложение могло перестать отвечать.')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.locator('[data-act="diagnostics"]').first().click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('SELFAURA-diagnostic-report.json');
});
