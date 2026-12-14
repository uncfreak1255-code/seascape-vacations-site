// One-shot owner-form confirmation + internal notify.
// Not a drip. Not sales outreach. Not guest Mailchimp.
// Internal notify accepts phone-only leads; owner ack requires a usable email.

const {
  DEFAULT_FROM,
  getMsGraphMailConfig,
  missingGraphConfigReason,
  sendMailViaGraph
} = require("./_owner-lead-mail");
const { refCode } = require("./_owner-first-touch");
const { isOwnerLeadDeliveryComplete } = require("./_owner-lead-delivery");

function normalizeText(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function isUsableOwnerEmail(email) {
  const value = normalizeText(email);
  if (!value || value.length > 254) return false;
  // Practical gate only: require local@domain.tld shape. Do not invent DNS checks.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function hasUsableOwnerContact(contact) {
  const phone = normalizeText(contact && contact.phone);
  return isUsableOwnerEmail(contact && contact.email)
    || (!phone.includes("@") && phone.replace(/\D/g, "").length >= 7);
}

function firstNameFromContact(contact) {
  const name = normalizeText(contact && contact.name);
  if (!name) return "";
  return name.split(/\s+/)[0];
}

function buildOwnerConfirmationEmail(contact, env = process.env) {
  const config = getMsGraphMailConfig(env);
  const from = (config && config.from) || DEFAULT_FROM;
  const email = normalizeText(contact && contact.email);
  const greetingName = firstNameFromContact(contact);
  const greeting = greetingName ? `Hi ${greetingName},` : "Hi,";

  const text = [
    greeting,
    "",
    "Thanks for sending your revenue review request. A real person at Seascape will follow up, usually within 48 hours.",
    "",
    "If you still need to add a listing link or property address, or a sentence about what feels off, reply to this email.",
    "",
    "— Sawyer and the Seascape team",
    from,
    "(941) 704-8545"
  ].join("\n");

  return {
    kind: "owner_confirmation",
    from,
    to: email,
    replyTo: from,
    subject: "We got your Seascape revenue review request",
    contentType: "Text",
    text
  };
}

function buildInternalOwnerLeadNotifyEmail(contact, env = process.env) {
  const config = getMsGraphMailConfig(env);
  const from = (config && config.from) || DEFAULT_FROM;
  const internalTo = (config && config.internalTo) || from;
  const submissionId = normalizeText(contact && contact.submissionId) || "unknown";
  const letterCode = refCode(contact && contact.firstTouch && contact.firstTouch.ref);

  const lines = [
    "A new owner-revenue-teardown submission needs a human follow-up within 48 hours.",
    "",
    `Name: ${normalizeText(contact && contact.name) || "(none)"}`,
    `Email: ${normalizeText(contact && contact.email) || "(none)"}`,
    `Phone: ${normalizeText(contact && contact.phone) || "(none)"}`,
    `Property address: ${normalizeText(contact && contact.propertyAddress) || "(none)"}`,
    `Listing URL: ${normalizeText(contact && contact.listingUrl) || "(none)"}`,
    `Current manager: ${normalizeText(contact && contact.currentManager) || "(none)"}`,
    `What feels off: ${normalizeText(contact && contact.whatFeelsOff) || "(none)"}`,
    `Heard about us: ${normalizeText(contact && contact.heardAbout) || "(none)"}`,
    `What they asked: ${normalizeText(contact && contact.heardAboutPrompt) || "(none)"}`,
    `Letter code: ${letterCode || "(none)"}`,
    `Source page: ${normalizeText(contact && contact.sourcePageSlug) || "(none)"}`,
    `Market: ${normalizeText(contact && contact.market) || "(none)"}`,
    `Submission ID: ${submissionId}`,
    "",
    isUsableOwnerEmail(contact && contact.email)
      ? "The owner was sent a confirmation ack only. Sales next steps stay founder-gated."
      : "No owner confirmation email was sent because no usable email was provided. Follow up using the phone number above. Sales next steps stay founder-gated."
  ];

  return {
    kind: "internal_notify",
    from,
    to: internalTo,
    replyTo: isUsableOwnerEmail(contact && contact.email) ? normalizeText(contact.email) : from,
    subject: `New owner lead — revenue review request (${submissionId})`,
    contentType: "Text",
    text: lines.join("\n")
  };
}

async function sendOwnerLeadConfirmationEmails(
  contact,
  injectedFetch,
  env = process.env,
  deliveryState = {}
) {
  if (!contact || typeof contact !== "object") {
    return { sent: false, reason: "missing_contact" };
  }

  if (!hasUsableOwnerContact(contact)) {
    return { sent: false, reason: "missing_contact_handle" };
  }

  const ownerRequired = isUsableOwnerEmail(contact.email);
  const ownerAlreadySent = deliveryState && deliveryState.ownerSent === true;
  const internalAlreadySent = deliveryState && deliveryState.internalSent === true;
  const config = getMsGraphMailConfig(env);
  if (!config) {
    const reason = missingGraphConfigReason(env);
    console.error("owner_lead_confirmation_not_sent", {
      reason,
      submissionId: normalizeText(contact.submissionId) || undefined,
      hasEmail: ownerRequired
    });
    return {
      sent: false,
      ownerSent: ownerAlreadySent,
      internalSent: internalAlreadySent,
      ownerStatus: ownerRequired ? undefined : "skipped",
      reason
    };
  }

  const internalMessage = buildInternalOwnerLeadNotifyEmail(contact, env);

  const ownerResult = !ownerRequired
    ? { sent: false, reason: "missing_email" }
    : ownerAlreadySent
    ? { sent: true, reason: "already_sent" }
    : await sendMailViaGraph(buildOwnerConfirmationEmail(contact, env), injectedFetch, env);

  if (ownerRequired && !ownerResult.sent) {
    console.error("owner_lead_confirmation_not_sent", {
      reason: ownerResult.reason,
      submissionId: normalizeText(contact.submissionId) || undefined,
      hasEmail: true
    });
    return {
      sent: false,
      ownerSent: false,
      internalSent: internalAlreadySent,
      reason: ownerResult.reason,
      ambiguous: Boolean(ownerResult.ambiguous),
      owner: ownerResult,
      internal: { sent: false, reason: "skipped_after_owner_failure" }
    };
  }

  const internalResult = internalAlreadySent
    ? { sent: true, reason: "already_sent" }
    : await sendMailViaGraph(internalMessage, injectedFetch, env);
  const ownerSent = ownerAlreadySent || (ownerRequired && ownerResult.sent);
  const internalSent = internalAlreadySent || internalResult.sent;
  const ambiguous = Boolean(ownerResult.ambiguous || internalResult.ambiguous);
  const sent = isOwnerLeadDeliveryComplete({ ownerSent, internalSent }, ownerRequired);

  if (!internalResult.sent && !internalAlreadySent) {
    console.error("owner_lead_internal_notify_not_sent", {
      reason: internalResult.reason,
      submissionId: normalizeText(contact.submissionId) || undefined
    });
  }

  return {
    sent,
    ownerSent,
    internalSent,
    ownerStatus: ownerRequired ? undefined : "skipped",
    ambiguous,
    deliveryStatus: ambiguous ? "unknown" : (sent ? "sent" : undefined),
    reason: internalSent ? "sent" : (ownerRequired ? "owner_sent_internal_failed" : internalResult.reason),
    owner: ownerResult,
    internal: internalResult
  };
}

module.exports = {
  isUsableOwnerEmail,
  hasUsableOwnerContact,
  buildOwnerConfirmationEmail,
  buildInternalOwnerLeadNotifyEmail,
  sendOwnerLeadConfirmationEmails
};
