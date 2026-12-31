import { expect, test } from '@playwright/test';

test.describe('TalentDesk 2.0 Complete E2E & Responsive Verification', () => {
  test('verifies Graphite & Emerald identity, themes, Journey Flow, Productivity tasks, Presets, Scorecard, Compare diff, Calendar view, and zero console errors', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');
    await expect(page.getByText('Enterprise Hiring Workspace')).toBeVisible();

    await page.getByRole('button', { name: 'Use demo' }).click();
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'graphite');
    await expect(page.getByText(/Live Pipeline Pulse/i)).toBeVisible();
    await expect(page.getByText('Recruitment Journey Flow')).toBeVisible();
    await expect(page.getByText('Productivity Center')).toBeVisible();

    await page.getByRole('button', { name: '30 days' }).click();
    await page.getByRole('button', { name: 'All time' }).click();

    await page.getByRole('button', { name: 'Switch workspace theme' }).click();
    await page.getByRole('button', { name: /Midnight Graphite/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'midnight');

    await page.getByRole('button', { name: 'Switch workspace theme' }).click();
    await page.getByRole('button', { name: /Warm Editorial/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'editorial');

    await page.getByRole('button', { name: 'Switch workspace theme' }).click();
    await page.getByRole('button', { name: /Nordic Sage/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sage');

    await page.getByRole('button', { name: 'Switch workspace theme' }).click();
    await page.getByRole('button', { name: /Graphite & Emerald/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'graphite');

    await page.getByRole('link', { name: 'Applicants', exact: true }).click();
    await expect(page.getByText('Saved Views')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Shortlisted Ready', exact: true })).toBeVisible();

    const firstRowCheckbox = page.locator('tbody tr').nth(0).locator('input[type="checkbox"]');
    const secondRowCheckbox = page.locator('tbody tr').nth(1).locator('input[type="checkbox"]');
    await firstRowCheckbox.click();
    await secondRowCheckbox.click();
    await page.getByRole('button', { name: /Compare \(2\)/i }).click();
    await expect(page.getByRole('heading', { name: 'Compare Candidates' })).toBeVisible();
    await page.getByRole('button', { name: 'Close comparison' }).click();
    await page.getByRole('button', { name: 'Clear' }).click();

    const searchInput = page.getByLabel('Search candidates');
    await searchInput.fill('Priya Verma');
    await expect(page.locator('tbody tr')).toHaveCount(1);

    await page.locator('tbody tr').first().click();
    const drawer = page.getByRole('dialog');
    await expect(drawer.getByText('Profile Completeness')).toBeVisible();

    await drawer.getByRole('button', { name: 'Evaluation' }).click();
    await expect(drawer.getByText('Structured Evaluation Scorecard')).toBeVisible();
    await drawer.getByRole('button', { name: 'Save Scorecard' }).click();

    await drawer.getByRole('button', { name: /Tasks/i }).click();
    const taskTitle = `E2E follow-up ${Date.now()}`;
    await drawer.getByPlaceholder(/confirm interview slot/i).fill(taskTitle);
    await drawer.getByRole('button', { name: 'Add Task' }).click();
    await expect(drawer.getByText(taskTitle)).toBeVisible();

    await drawer.getByRole('button', { name: /Notes/i }).click();
    const noteText = `TalentDesk 2.0 note ${Date.now()}`;
    await drawer.getByPlaceholder(/document evaluation impressions/i).fill(noteText);
    await drawer.getByRole('button', { name: 'Add Note' }).click();
    await expect(drawer.getByText(noteText)).toBeVisible();

    await page.reload();
    await expect(page.locator('tbody tr').first()).toContainText('Priya Verma');
    await page.locator('tbody tr').first().click();
    const reloadedDrawer = page.getByRole('dialog');
    await reloadedDrawer.getByRole('button', { name: /Notes/i }).click();
    await expect(reloadedDrawer.getByText(noteText)).toBeVisible();
    await reloadedDrawer.getByRole('button', { name: 'Close panel' }).click();

    await page.getByRole('link', { name: 'Pipeline', exact: true }).click();
    await expect(page.getByText('Active Pipeline')).toBeVisible();

    await page.getByRole('link', { name: 'Interviews', exact: true }).click();
    await page.getByRole('button', { name: 'Calendar view' }).click();
    await expect(page.getByText('Weekly Interview Calendar')).toBeVisible();
    await page.getByRole('button', { name: 'Agenda view' }).click();
    await page.getByRole('button', { name: 'List view' }).click();

    await page.getByRole('link', { name: 'Analytics', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Hiring Analytics' })).toBeVisible();

    await page.getByRole('link', { name: 'Settings', exact: true }).click();
    await expect(page.getByText('Theme Studio')).toBeVisible();
    await expect(page.getByText('Live Workspace Snapshot')).toBeVisible();
    await expect(page.getByText('Keyboard Shortcuts')).toBeVisible();
    await expect(page.getByText('System & Environment')).toBeVisible();

    const viewports = [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
      { width: 360, height: 740 }
    ];

    await page.getByRole('link', { name: 'Overview', exact: true }).click();
    for (const vp of viewports) {
      await page.setViewportSize(vp);
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth + 2;
      });
      expect(hasOverflow, `Horizontal overflow detected at ${vp.width}x${vp.height}`).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
  });
});
