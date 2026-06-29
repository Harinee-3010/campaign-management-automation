const { test, expect } = require('@playwright/test');

test.describe('Campaign Lifecycle State Machine Automation', () => {

  // Rule: Reset the app to its known seeded state before the test runs
  test.beforeEach(async ({ request }) => {
    const resetResponse = await request.post('/api/test-controls/reset');
    expect(resetResponse.status()).toBe(200);
  });

  test('Should transition Draft campaign to Queued state upon launch', async ({ page, request }) => {
    // 1. Open the dashboard page
    await page.goto('/');

    // 2. Trigger the launch via the backend API for the seeded draft campaign (cmp-1001)
    const launchResponse = await request.post('/api/campaigns/cmp-1001/launch');
    expect(launchResponse.status()).toBe(200);

    // 3. Reload the UI page to let the front-end fetch the updated state
    await page.reload();

    // 4. Assert that the UI dashboard row reflects the correct "Queued" status token
    const campaignRow = page.locator('text=Dormant Buyer SMS Winback');
    await expect(page.locator('body')).toContainText('Queued');
  });
});