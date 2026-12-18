import { expect, test } from '@playwright/test';

test('@smoke Có thể chọn và bỏ chọn thông báo', async ({ page }) => {
  await page.setContent('<label><input type="checkbox"> Nhận thông báo</label>');
  const checkbox = page.getByRole('checkbox', { name: 'Nhận thông báo' });
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await checkbox.uncheck();
  await expect(checkbox).not.toBeChecked();
});
