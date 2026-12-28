# Wecoden contact backend

The Node server serves the existing website and receives contact inquiries at
`/api/contact`. It sends them to `hello@wecoden.com` using the configured SMTP
mailbox. Replies go to the visitor's supplied email address.

## Run locally

Use Node.js 20 or newer. Run `npm ci` and `npm test` in the repository root.
The tests use a simulated mail transport and do not send real messages.

Set the following environment variables in your hosting environment before
running `npm start`.

| Variable | Value |
| --- | --- |
| PORT | Hosting platform's port, or 3000 locally |
| SMTP_HOST | Your Zoho Mail SMTP server for your account's region |
| SMTP_PORT | Your SMTP port |
| SMTP_USER | The sending mailbox, normally hello@wecoden.com |
| SMTP_PASSWORD | The mailbox's SMTP credential |

Keep the credential in your host's environment settings. The example file
contains placeholders only. Do not commit real credentials.

## Publish on Netlify

The repository also includes a Netlify build and a serverless contact function.
Connect the repository to a Netlify project using the `main` branch. Netlify
reads `netlify.toml` to build the website and function. Add the four SMTP
variables above to the project's environment, then redeploy. The Netlify
build enables the contact function. Mailbox settings are read by the function
at runtime.

Test the Netlify preview by submitting a labeled inquiry and checking
`hello@wecoden.com`. The website's design remains unchanged. The existing
GitHub Pages domain will continue using the email draft fallback until the
domain is connected to the new deployment.

Netlify's free plan has usage limits. See its
[current pricing](https://www.netlify.com/pricing/) before publishing.

## Publish on another Node host

GitHub Pages serves static files and cannot run this Node server. Its existing
deployment continues to show the email-draft fallback. For automatic delivery,
deploy this repository to a Node-capable host with the variables above, using
`npm ci` as the build command and `npm start` as the start command. The server
automatically enables direct submission on the website it serves. Point your
website domain to that deployment when it is ready.

After deployment, submit a test inquiry and confirm it arrives in Zoho Mail.
Check the mailbox's spam folder if it does not arrive.
