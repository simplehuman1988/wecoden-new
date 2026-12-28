const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');

async function withApp(transport, run) {
  const server = createApp(transport, 'hello@wecoden.com').listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    await run(base);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

const inquiry = {
  name: 'Test Visitor', email: 'visitor@example.com', company: 'Example',
  region: 'GCC', services: 'Technical Marketing', message: 'Test inquiry'
};

function submit(base, body) {
  return fetch(base + '/api/contact', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
}

test('serves the same-origin endpoint and sends a valid inquiry', async () => {
  let sent;
  await withApp({ sendMail: async mail => { sent = mail; } }, async base => {
    const config = await fetch(base + '/js/contact-config.js');
    assert.match(await config.text(), /\/api\/contact/);
    const page = await fetch(base + '/contact-us.html');
    assert.equal(page.status, 200);
    const response = await submit(base, inquiry);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(sent.to, 'hello@wecoden.com');
    assert.equal(sent.replyTo, inquiry.email);
    assert.match(sent.text, /Test inquiry/);
  });
});

test('rejects incomplete inquiries without sending', async () => {
  let sent = false;
  await withApp({ sendMail: async () => { sent = true; } }, async base => {
    const response = await submit(base, { ...inquiry, email: 'invalid' });
    assert.equal(response.status, 400);
    assert.equal(sent, false);
  });
});

test('reports delivery failures', async () => {
  await withApp({ sendMail: async () => { throw new Error('Unavailable'); } }, async base => {
    const response = await submit(base, inquiry);
    assert.equal(response.status, 502);
    assert.equal((await response.json()).ok, false);
  });
});
