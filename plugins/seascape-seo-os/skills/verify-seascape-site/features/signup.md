# Recover a guest signup

## Sub-features

Keep the guest's details and consent across a temporary failure.

- Source: `src/assets/js/guest-signup.js`
- Source: `src/assets/js/guest.js`

## How to get to it (user POV)

On the homepage enter Test Guest and guest@example.test in the email offer. The fixture returns 503 then 200. Retry and browse homes.

## Driving it with e2e

The failed attempt keeps the email and hides the offer. Both attempts preserve the submission ID. Success reveals SAVE50 and carries it into the catalog.

- Test: guest email capture retries a temporary failure before revealing SAVE50 and browsing homes

## Gotchas

No real Mailchimp request. A pending tag is not success. The separate owner capture visual suite exercises pending delivery.
