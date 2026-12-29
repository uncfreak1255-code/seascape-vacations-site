# Request an owner review

## Sub-features

Validate a contact, retain attribution and retry a failed inquiry.

- Source: `src/property-management/index.njk`
- Source: `src/_includes/partials/owner-evaluation-form.njk`
- Source: `src/assets/js/owner-first-touch.js`

## How to get to it (user POV)

Open Revenue Review at /property-management/. Submit invalid then valid synthetic contact details. Follow the hub and shared form paths with letter and campaign fields. Return after the simulated failure and retry.

## Driving it with e2e

Invalid input cannot submit. Inspect the intercepted form payload, then the mock confirmation. A retry produces two attempted posts with the same contact.

- Test: owner revenue review validates contact routing and posts only to the intercepted local form endpoint
- Test: owner hub form captures letter ref and utm fields in the submitted payload
- Test: shared owner evaluation form captures letter ref and utm fields in the submitted payload
- Test: an owner request that cannot be saved can be retried after returning to the form

## Gotchas

Form variants differ. The response is a local fixture and cannot prove delivery to the owner or inbox.
