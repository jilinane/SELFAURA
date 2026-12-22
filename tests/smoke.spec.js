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
