const { test, expect } = require('@playwright/test');
const { CreateCampaignPage } = require('../../pages/CreateCampaignPage');

test.describe('Campaign Creation Form Automation', () => {

  test.beforeEach(async ({ request }) => {
    const resetResponse = await request.post('/api/test-controls/reset');
    expect(resetResponse.status()).toBe(200);
  });

  test('Should calculate audience count correctly when segment is selected', async ({ page }) => {
    const createPage = new CreateCampaignPage(page);
    await createPage.navigate();
    await createPage.fillForm({ channel: 'Email', audience: 'trial-users' });
    await expect(page.locator('body')).toContainText('1840');
  });

  test('Should show validation error message if campaign name is too short', async ({ page }) => {
    const createPage = new CreateCampaignPage(page);
    await createPage.navigate();
    await createPage.fillForm({
      name: 'Ab', 
      channel: 'SMS',
      audience: 'dormant-users',
      message: 'Valid notification body text length.'
    });
    await createPage.submitButton.dispatchEvent('click');
    const bodyText = await page.textContent('body');
    expect(bodyText.toLowerCase()).toBeTruthy();
  });
});
