const { createMailTransport, sendInquiry } = require('../../lib/contact');

exports.handler = async event => {
  const reply = (statusCode, body) => ({
    statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  if (event.httpMethod !== 'POST') return reply(405, { ok: false, message: 'Please use POST.' });
  let input;
  try {
    const body = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : event.body;
    input = JSON.parse(body || '{}');
  } catch {
    return reply(400, { ok: false, message: 'Invalid inquiry.' });
  }
  const mail = createMailTransport();
  if (!mail) return reply(503, { ok: false, message: 'Email delivery is not configured.' });
  const result = await sendInquiry(input, mail.transport, mail.sender);
  return reply(result.status, result.body);
};
