const express = require('express');
const { createMailTransport, sendInquiry } = require('./lib/contact');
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
    const result = await sendInquiry(req.body, transport, sender);
    return res.status(result.status).json(result.body);
  });

  app.use(express.static(path.join(__dirname)));
  return app;
}

if (require.main === module) {
  const mail = createMailTransport();
  if (!mail) {
    console.error('Set SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASSWORD before starting.');
    process.exit(1);
  }
  const listenPort = Number(process.env.PORT || 3000);
  createApp(mail.transport, mail.sender).listen(listenPort, () => {
    console.log('Wecoden website listening on port ' + listenPort);
  });
}

module.exports = { createApp };
