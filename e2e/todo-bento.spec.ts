import { expect, test } from '@playwright/test';

test.describe('Todo Bento E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
  });

  test('thêm công việc mới, gắn tag và giữ lại sau khi tải lại trang', async ({
    page,
  }) => {
    const input = page.getByPlaceholder('Nhập việc cần làm hôm nay...');
    await input.fill('Viết E2E test với Playwright');
    await page.getByRole('button', { name: '#Học', exact: true }).click();
    await page.getByRole('button', { name: 'Thêm việc' }).click();

    await expect(page.getByText('Viết E2E test với Playwright')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Viết E2E test với Playwright')).toBeVisible();
  });

  test('xóa công việc và bấm Hoàn tác để khôi phục', async ({ page }) => {
    const targetTitle = 'Công việc thử xóa và hoàn tác';
    await page.getByPlaceholder('Nhập việc cần làm hôm nay...').fill(targetTitle);
    await page.getByRole('button', { name: 'Thêm việc' }).click();

    const itemRow = page.locator('li', { hasText: targetTitle });
    await expect(itemRow).toBeVisible();
    await itemRow.getByRole('button', { name: 'Xóa' }).click();

    await expect(page.getByText(targetTitle, { exact: true })).toBeHidden();
    await expect(page.getByRole('status')).toContainText(targetTitle);

    await page.getByRole('button', { name: 'Hoàn tác' }).click();
    await expect(page.getByText(targetTitle, { exact: true })).toBeVisible();
  });

  test('chuyển đổi Dark Mode, đổi ngôn ngữ VI/EN và điều hướng 4 trang', async ({
    page,
  }) => {
    // Bật Dark Mode
    await page.getByRole('button', { name: 'Chuyển sang chế độ Tối' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Đổi sang tiếng Anh
    await page.getByRole('button', { name: 'VI', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Task Manager' })).toBeVisible();

    // Điều hướng sang các trang khác
    await page.getByRole('link', { name: 'Calendar' }).click();
    await expect(page).toHaveURL(/\/calendar$/);
    await expect(page.getByRole('heading', { name: 'Task Calendar' })).toBeVisible();

    await page.getByRole('link', { name: 'Stats' }).click();
    await expect(page).toHaveURL(/\/stats$/);
    await expect(
      page.getByRole('heading', { name: 'Priority Breakdown' })
    ).toBeVisible();

    await page.getByRole('link', { name: 'Settings' }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });
});
