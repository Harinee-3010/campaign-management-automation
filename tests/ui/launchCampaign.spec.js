const { test, expect } = require('@playwright/test');

test.describe('Campaign Lifecycle State Machine Automation', () => {

  test.beforeEach(async ({ request }) => {
    const resetResponse = await request.post('/api/test-controls/reset');
    expect(resetResponse.status()).toBe(200);
  });

  test('Should transition Draft campaign to Queued state upon launch', async ({ page, request }) => {
    await page.goto('/');
    const launchResponse = await request.post('/api/campaigns/cmp-1001/launch');
    expect(launchResponse.status()).toBe(200);

    await page.reload();
    await expect(page.locator('body')).toContainText('Queued');
  });

  test('Should not allow launching a campaign that is already in a Sent state', async ({ page, request }) => {
    await page.goto('/');
    const invalidLaunchResponse = await request.post('/api/campaigns/cmp-1003/launch', { failOnStatusCode: false });
    expect(invalidLaunchResponse.status()).toBeGreaterThanOrEqual(400);
  });
});
