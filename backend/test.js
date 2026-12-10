const assert = require('assert');
const http = require('http');
const app = require('./server');

const server = app.listen(0, async () => {
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.strictEqual(healthRes.status, 200, 'Health endpoint should return 200');
    const healthData = await healthRes.json();
    assert.strictEqual(healthData.status, 'ok', 'Health status should be ok');

    const destRes = await fetch(`${baseUrl}/api/destinations`);
    assert.strictEqual(destRes.status, 200, 'Destinations endpoint should return 200');
    const destData = await destRes.json();
    assert.ok(Array.isArray(destData) && destData.length === 3, 'Should return 3 destinations');

    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Explorer',
        email: 'test@example.com',
        subject: 'Tour Inquiry',
        message: 'Testing automated CI pipeline.'
      })
    });
    assert.strictEqual(contactRes.status, 201, 'Contact endpoint should return 201');

    console.log('All backend tests passed!');
    server.close(() => process.exit(0));
  } catch (err) {
    console.error('Backend test failed:', err);
    server.close(() => process.exit(1));
  }
});
