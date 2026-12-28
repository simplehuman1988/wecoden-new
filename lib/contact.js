const nodemailer = require('nodemailer');

function createMailTransport(env = process.env) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD) return null;
  const port = Number(SMTP_PORT);
  return {
    sender: SMTP_USER,
    transport: nodemailer.createTransport({
      host: SMTP_HOST, port, secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD }
    })
  };
}

async function sendInquiry(input, transport, sender) {
  input = input || {};
  const field = (name, max) => typeof input[name] === 'string'
    ? input[name].trim().slice(0, max) : '';
  const name = field('name', 150);
  const email = field('email', 254);
  const company = field('company', 200);
  const region = field('region', 100);
  const services = field('services', 1000);
  const message = field('message', 10000);
  if (!name || !company || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: 400, body: { ok: false, message: 'Please complete the required fields with a valid email address.' } };
  }
  try {
    await transport.sendMail({
      from: { name: 'Wecoden Website', address: sender },
      to: 'hello@wecoden.com', replyTo: email, subject: 'New Wecoden website inquiry',
      text: [
        'Name: ' + name, 'Email: ' + email, 'Company: ' + company,
        'Region: ' + region, 'Services: ' + services, '', 'Inquiry:', message
      ].join('\n')
    });
    return { status: 200, body: { ok: true } };
  } catch {
    return { status: 502, body: { ok: false, message: 'Email delivery is temporarily unavailable. Please try again later.' } };
  }
}

module.exports = { createMailTransport, sendInquiry };
