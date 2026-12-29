const {
  MAILCHIMP_EVENT_NAME,
  buildGuestMailchimpEvent,
  buildGuestMailchimpTags,
  buildMailchimpSubscriberHash,
  deriveMailchimpAudienceId,
  deriveMailchimpServerPrefix,
  splitName
} = require("./_guest-email-capture-metrics");

function parseAudienceIds(value) {
  return String(value || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function buildMailchimpConfig(env = process.env) {
  const apiKey = String(env.MAILCHIMP_API_KEY || "").trim();
  const serverPrefix = deriveMailchimpServerPrefix(apiKey, env.MAILCHIMP_SERVER_PREFIX);
  const audienceId = deriveMailchimpAudienceId(
    parseAudienceIds(env.MAILCHIMP_AUDIENCE_IDS)[0] || env.MAILCHIMP_AUDIENCE_ID
  );

  if (!apiKey || !serverPrefix || !audienceId) {
    return null;
  }

  return {
    apiKey,
    serverPrefix,
    audienceId
  };
}

function buildMailchimpAuthHeader(apiKey) {
  return `Basic ${Buffer.from(`seascape:${apiKey}`).toString("base64")}`;
}

async function requestMailchimpJson(config, pathname, method, body, injectedFetch) {
  const transport = injectedFetch || fetch;
  const response = await transport(
    `https://${config.serverPrefix}.api.mailchimp.com/3.0${pathname}`,
    {
      method,
      headers: {
        authorization: buildMailchimpAuthHeader(config.apiKey),
        accept: "application/json",
        "content-type": "application/json; charset=utf-8"
      },
      body: body ? JSON.stringify(body) : undefined
    }
  );

  if (!response.ok) {
    const error = new Error(`Mailchimp API ${method} ${pathname} failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  const rawBody = typeof response.text === "function" ? await response.text() : "";
  if (!rawBody) {
    return null;
  }

  return JSON.parse(rawBody);
}

async function submitToMailchimpApi(payload, receipt, config, injectedFetch) {
  const subscriberHash = buildMailchimpSubscriberHash(payload.email);
  const { firstName, lastName } = splitName(payload.name);
  const mergeFields = {};
  const tags = buildGuestMailchimpTags(receipt);
  const warnings = [];
  const event = buildGuestMailchimpEvent(receipt);
  let appliedTags = [];
  let tagRejectionStatus;

  if (firstName) {
    mergeFields.FNAME = firstName;
  }
  if (lastName) {
    mergeFields.LNAME = lastName;
  }

  const memberBody = {
    email_address: String(payload.email || "").trim().toLowerCase(),
    status_if_new: "subscribed"
  };
  if (Object.keys(mergeFields).length > 0) {
    memberBody.merge_fields = mergeFields;
  }

  await requestMailchimpJson(
    config,
    `/lists/${encodeURIComponent(config.audienceId)}/members/${subscriberHash}`,
    "PUT",
    memberBody,
    injectedFetch
  );

  if (tags.length > 0) {
    try {
      await requestMailchimpJson(
        config,
        `/lists/${encodeURIComponent(config.audienceId)}/members/${subscriberHash}/tags`,
        "POST",
        {
          tags: tags.map((name) => ({ name, status: "active" }))
        },
        injectedFetch
      );
      appliedTags = tags;
    } catch (error) {
      console.error("mailchimp_tags_sync_failed", {
        message: error && error.message ? error.message : String(error)
      });
      // A timeout or server error can arrive after the provider applied the tags.
      if (error?.status === 429) tagRejectionStatus = 429;
      warnings.push("mailchimp_tags_sync_failed");
    }
  }

  if (event) {
    try {
      await requestMailchimpJson(
        config,
        `/lists/${encodeURIComponent(config.audienceId)}/members/${subscriberHash}/events`,
        "POST",
        event,
        injectedFetch
      );
    } catch (error) {
      console.error("mailchimp_event_sync_failed", {
        message: error && error.message ? error.message : String(error)
      });
      warnings.push("mailchimp_event_sync_failed");
    }
  }

  return {
    mode: "marketing_api",
    warnings,
    tags: appliedTags,
    tagRejectionStatus,
    eventName: event ? event.name : MAILCHIMP_EVENT_NAME,
    subscriberHash
  };
}

async function submitToMailchimp(payload, receipt, injectedFetch, config = buildMailchimpConfig()) {
  if (!config) {
    console.error("marketing_api_unconfigured", {
      reason: "missing_mailchimp_marketing_api_config"
    });
    const error = new Error("marketing_api_unconfigured");
    error.code = "marketing_api_unconfigured";
    throw error;
  }

  try {
    return await submitToMailchimpApi(payload, receipt, config, injectedFetch);
  } catch (error) {
    if (error && error.code === "marketing_api_unconfigured") {
      throw error;
    }
    console.error("marketing_api_submit_failed", {
      message: error && error.message ? error.message : String(error)
    });
    const wrapped = new Error("marketing_api_submit_failed");
    wrapped.code = "marketing_api_submit_failed";
    wrapped.cause = error;
    throw wrapped;
  }
}

module.exports = { buildMailchimpConfig, requestMailchimpJson, submitToMailchimp };
