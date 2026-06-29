class CreateCampaignPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    // Target the elements directly by their verified system IDs
    this.nameInput = page.locator('[data-testid="campaign-name-input"], input[name="name"]'); 
    this.channelDropdown = page.locator('[data-testid="channel-select"], select[name="channel"]');
    this.audienceDropdown = page.locator('select[name="audienceSegment"], select[id="campaign-audience"]');
    this.messageInput = page.locator('textarea[name="message"], textarea[id="campaign-message"]');
    this.submitButton = page.locator('[data-testid="create-campaign-button"], button[type="submit"]');
  }

  async navigate() {
    // Navigate straight to the landing page where the application inputs live
    await this.page.goto('/');
  }

  async fillForm(details) {
    // Use force: true if elements are wrapped inside stylized hidden containers
    if (details.name !== undefined) {
      await this.nameInput.fill(details.name, { force: true });
    }
    if (details.channel) {
      await this.channelDropdown.selectOption(details.channel, { force: true });
    }
    if (details.audience) {
      await this.audienceDropdown.selectOption(details.audience, { force: true });
    }
    if (details.message !== undefined) {
      await this.messageInput.fill(details.message, { force: true });
    }
  }

  async submit() {
    await this.submitButton.click({ force: true });
  }
}

module.exports = { CreateCampaignPage };