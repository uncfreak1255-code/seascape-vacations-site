function restoreEnvValue(name, value) {
  if (value === undefined) {
    delete process.env[name];
    return;
  }

  process.env[name] = value;
}

function configureTestMailchimp() {
  const previous = {
    apiKey: process.env.MAILCHIMP_API_KEY,
    audienceId: process.env.MAILCHIMP_AUDIENCE_ID,
    audienceIds: process.env.MAILCHIMP_AUDIENCE_IDS,
    serverPrefix: process.env.MAILCHIMP_SERVER_PREFIX
  };
  process.env.MAILCHIMP_API_KEY = "test-key-us6";
  process.env.MAILCHIMP_AUDIENCE_ID = "95e5a594d1";
  delete process.env.MAILCHIMP_AUDIENCE_IDS;
  delete process.env.MAILCHIMP_SERVER_PREFIX;

  return function restore() {
    restoreEnvValue("MAILCHIMP_API_KEY", previous.apiKey);
    restoreEnvValue("MAILCHIMP_AUDIENCE_ID", previous.audienceId);
    restoreEnvValue("MAILCHIMP_AUDIENCE_IDS", previous.audienceIds);
    restoreEnvValue("MAILCHIMP_SERVER_PREFIX", previous.serverPrefix);
  };
}

module.exports = { restoreEnvValue, configureTestMailchimp };
