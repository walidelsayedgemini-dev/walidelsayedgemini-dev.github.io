# Contact provider — Web3Forms / hCaptcha (2026-12-02)

The portfolio is hosted on GitHub Pages, so it cannot run a private server endpoint. The form uses the documented Web3Forms JSON endpoint `POST https://api.web3forms.com/submit`. The browser may contain a Web3Forms **public access key** (a UUID); it must never contain a private Web3Forms account/API token. The repository currently ships `public/contact-config.json` with `accessKey: ""`, so the UI must remain in honest unconfigured mode until the owner activates the provider and supplies the public key.

The request sends JSON fields only: `access_key`, optional `name` and `email`, `message`, `subject`, `from_name`, `botcheck: false`, and the required `h-captcha-response`. It does not send CC, autoresponder, arbitrary endpoints, query-string content, or hidden provider options. The client treats a submission as accepted only when the HTTP response has `ok === true` **and** the parsed JSON has `success === true`; an HTTP 200 with false/unknown/HTML content is a failure. HTTP 429, 400/403/setup/captcha, network/timeout, and unknown JSON are surfaced as separate states, with no automatic retry.

Spam protection is intentionally layered: bounded local validation, an off-screen honeypot (`botcheck`), a request lock, a short per-tab cooldown timestamp, and server validation of a required hCaptcha token. hCaptcha is loaded manually and lazily from `https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off` only after a valid preview and explicit consent. The fixed free-plan sitekey is `50b2fe65-b00b-4b9e-ad62-3ba471098be2`; the Web3Forms dashboard must have hCaptcha enabled. Expired/error tokens reset the widget and require a fresh checkbox challenge.

The privacy notice tells visitors that Web3Forms receives the message, while hCaptcha processes verification data for spam prevention. Web3Forms may retain submissions for up to three years; this site does not store message contents locally. Visitors should avoid sensitive information. The notice links to [Web3Forms privacy](https://web3forms.com/privacy), updated 13 July 2026; its storage statement supersedes the older FAQ claim that no submissions are stored. The current Web3Forms homepage lists a free quota of 250 submissions per month; this is a quota, not a delivery guarantee. A provider-accepted response confirms receipt by the provider only, not mailbox delivery or a reply.

## Remaining owner activation step

1. Create/confirm the Web3Forms form for the destination inbox and enable hCaptcha in its dashboard.
2. Copy the form's public UUID access key into `public/contact-config.json` as `accessKey` (do not paste a private account/API token).
3. Deploy the updated static site and submit one non-sensitive test after the hCaptcha checkbox is visible. The UI should say provider accepted, while the owner separately verifies the mailbox.

Until step 2 is complete, direct sending is intentionally disabled and the generated email draft plus copy fallback remain available.

Onboarding at https://app.web3forms.com/onboarding/create was blocked by a Cloudflare human-verification screen after one manual checkbox attempt. No Web3Forms activation email was sent and no public form UUID was obtained. An earlier FormSubmit setup attempt returned HTTP403/Cloudflare1010 with an explicit non-retry result; it was not retried or bypassed. No actual provider messages were sent in regression testing: transport responses, configuration and CAPTCHA were mocked locally. The owner needs to finish the human-verification/create-form step in their own browser, then supply the public UUID, not a private API credential.

## Official implementation references

- https://docs.web3forms.com/getting-started/installation
- https://docs.web3forms.com/getting-started/api-reference.md
- https://docs.web3forms.com/getting-started/examples/ajax-contact-form-using-javascript.md
- https://docs.web3forms.com/getting-started/customizations/spam-protection/hcaptcha
- https://web3forms.com/privacy
- https://web3forms.com
