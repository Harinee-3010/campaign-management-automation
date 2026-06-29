const { test, expect } = require('@playwright/test');

test.describe('Campaign Management API Tests', () => {
  
  test.beforeEach(async ({ request }) => {
    const response = await request.post('/api/test-controls/reset', {
      data: {}
    });
    expect(response.status()).toBe(200);
  });

  test('GET /api/campaigns should return filtered SMS subset array', async ({ request }) => {
    const response = await request.get('/api/campaigns', {
      params: { channel: 'SMS' }
    });
    
    expect(response.status()).toBe(200);
    const body = await response.json();
    
    expect(body.data).toBeDefined();
    body.data.forEach(campaign => {
      expect(campaign.channel).toBe('SMS');
    });
  });
});