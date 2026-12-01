import {test,expect} from '@playwright/test';
test('home shows evidence labels',async({page})=>{ await page.goto('/'); await expect(page.getByText('Anomaly Ledger').first()).toBeVisible(); await expect(page.getByText(/Primary official record/).first()).toBeVisible(); });
test('search page works',async({page})=>{ await page.goto('/search?q=congressional'); await expect(page.getByText(/result/)).toBeVisible(); });
