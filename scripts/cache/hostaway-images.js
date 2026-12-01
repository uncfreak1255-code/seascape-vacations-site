const S3_PREFIX = "https://hostaway-platform.s3.us-west-2.amazonaws.com/";
const CDN_HOST = "bookingenginecdn.hostaway.com/";
const CDN_PREFIX = "https://" + CDN_HOST;

function rendition(cleanUrl, width, quality, alreadyOnCdn) {
  let assetUrl;
  if (alreadyOnCdn) {
    assetUrl = cleanUrl;
  } else if (cleanUrl.startsWith(S3_PREFIX)) {
    assetUrl = CDN_PREFIX + cleanUrl.slice(S3_PREFIX.length);
  } else {
    return null;
  }
  return `${assetUrl}?width=${width}&quality=${quality}&format=webp&v=2`;
}

function catalogImage(url, width = 1600) {
  if (!url || typeof url !== "string") return url;
  const cleanUrl = url.split("?")[0];
  return rendition(cleanUrl, width, 80, cleanUrl.includes(CDN_HOST)) ?? cleanUrl;
}

function importedImage(url, width = 1600) {
  if (!url || typeof url !== "string") return null;
  // The provider import only recognizes fully qualified HTTPS source URLs.
  const cleanUrl = url.split("?")[0];
  return rendition(cleanUrl, width, 80, cleanUrl.startsWith(CDN_PREFIX)) ?? cleanUrl;
}

function templateImage(url, width = 800) {
  const value = String(url || "").trim();
  const cleanUrl = value.split("?")[0];
  return rendition(cleanUrl, width, 82, cleanUrl.includes(CDN_HOST)) ?? value;
}

module.exports = { catalogImage, importedImage, templateImage };
