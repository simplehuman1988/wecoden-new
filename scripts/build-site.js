const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
fs.mkdirSync(output, { recursive: true });
for (const directory of ['assets', 'css', 'js', 'content', 'blog-posts', 'services-posts', 'admin']) {
  fs.cpSync(path.join(root, directory), path.join(output, directory), { recursive: true });
}
for (const entry of fs.readdirSync(root)) {
  if (entry.endsWith('.html')) fs.copyFileSync(path.join(root, entry), path.join(output, entry));
}
// Netlify functions read mailbox settings at runtime. Never require mailbox
// credentials to be available to the static-site build.
const configured = process.argv.includes('--netlify');
const endpoint = configured ? '/.netlify/functions/contact' : '';
fs.writeFileSync(path.join(output, 'js', 'contact-config.js'),
  'window.WecodenContactEndpoint = ' + JSON.stringify(endpoint) + ';\n');
console.log(configured ? 'Built site with the Netlify contact endpoint.' : 'Built site with email draft fallback.');
