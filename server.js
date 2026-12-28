const express = require('express');
const nodemailer = require('nodemailer');
const path = require('node:path');

function createApp(transport, sender) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/js/contact-config.js', (_req, res) => {
    res.type('application/javascript').set('Cache-Control', 'no-store')
      .send("window.WecodenContactEndpoint = '/api/contact';");
  });

  app.post('/api/contact', async (req, res) => {
    const input = req.body || {};
    const field = (name, max) => typeof input[name] === 'string'
      ? input[name].trim().slice(0, max) : '';
    const name = field('name', 150);
    const email = field('email', 254);
    const company = field('company', 200);
    const region = field('region', 100);
    const services = field('services', 1000);
    const message = field('message', 10000);

    if (!name || !company || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, message: 'Please complete the required fields with a valid email address.' });
    }
    try {
      await transport.sendMail({
        from: { name: 'Wecoden Website', address: sender },
        to: 'hello@wecoden.com',
        replyTo: email,
        subject: 'New Wecoden website inquiry',
        text: [
          'Name: ' + name, 'Email: ' + email, 'Company: ' + company,
          'Region: ' + region, 'Services: ' + services, '', 'Inquiry:', message
        ].join('\n')
      });
      return res.json({ ok: true });
    } catch {
      return res.status(502).json({ ok: false, message: 'Email delivery is temporarily unavailable. Please try again later.' });
    }
  });

  app.use(express.static(path.join(__dirname)));
  return app;
}

if (require.main === module) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD) {
    console.error('Set SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASSWORD before starting.');
    process.exit(1);
  }
  const port = Number(SMTP_PORT);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD }
  });
  const listenPort = Number(process.env.PORT || 3000);
  createApp(transport, SMTP_USER).listen(listenPort, () => {
    console.log('Wecoden website listening on port ' + listenPort);
  });
}

module.exports = { createApp };
