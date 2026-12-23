"use strict";
// The guide day look ("Pick your day"), drawn from the sky-* tokens in DESIGN.md at desktop and
// phone widths. A static picture of the selected direction: no page ships it yet, so there is
// no partial to render. Rules: docs/design/guide-day-look.md.
const SKIES = [["sky-day", "Daytime"], ["sky-sunset", "Sunset"], ["sky-night", "After dark"], ["sky-rain", "Rainy"]];

module.exports = function dayLookCards({ card, GUEST, C, wl }) {
  for (const key of [...SKIES.map(([k]) => k), "sky-sun", "sky-sea", "sky-sea-deep"]) {
    if (!C[key]) throw new Error(`DESIGN.md system.colors.${key} is missing; the guide day look card needs it`);
  }
  // The title and intro stay in the top 45% of the sky, where white text passes contrast.
  const css = `.dl{color:${C.ink};background:${C.bg};font:400 17px/1.55 var(--g-sans);overflow:hidden}
.dl *{box-sizing:border-box}.dl h2,.dl h3,.dl p{margin:0;font-family:inherit;color:inherit}
.dl-w{width:min(1240px,100% - 80px);margin:auto}
.dl-sky{position:relative;height:760px;padding-top:56px;color:#fff;background:${C["sky-sunset"]};overflow:hidden}
.dl-sky h2{font-size:clamp(44px,7vw,100px);font-weight:800;line-height:1.04;letter-spacing:-.035em;max-width:11ch}
.dl-sky p{font-size:20px;margin-top:16px}
.dl-sun{position:absolute;right:14%;top:330px;width:220px;height:220px;border-radius:50%;background:${C["sky-sun"]}}
.dl-sea{position:absolute;left:0;bottom:0;width:100%;height:150px}
.dl-ask{position:relative;margin-top:-150px;display:grid;grid-template-columns:1.4fr 1fr;gap:24px;padding:28px;background:#fff;border-radius:24px;box-shadow:0 24px 70px rgba(10,20,60,.22)}
.dl-ask b{display:block;margin-bottom:10px}.dl-seg{display:flex;padding:5px;border-radius:99px;background:${C.surface}}
.dl-seg span{flex:1;display:grid;place-items:center;min-height:48px;border-radius:99px;font-weight:700;font-size:16px}
.dl-seg .on{background:${C.ink};color:#fff}
.dl-res{padding:56px 0}.dl-res>h2{font-size:clamp(36px,4.6vw,62px);font-weight:800;line-height:1.04;letter-spacing:-.035em;margin-bottom:28px}
.dl-g{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.dl-g>div{padding:26px;border-radius:20px;background:${C.surface}}
.dl-g .lead{grid-column:1/-1;padding:44px;background:${C.ink};color:#fff}.dl-g h3{font-size:24px;font-weight:700;line-height:1.1}.dl-g .lead h3{font-size:46px}
.dl-m{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding-bottom:40px}.dl-m div{height:120px;border-radius:12px;display:flex;align-items:flex-start;padding:12px;color:#fff;font-weight:700}
@media(max-width:${wl.breakpoints.narrow}){.dl-w{width:calc(100% - 40px)}.dl-sky{height:700px;padding-top:36px}.dl-sky p{font-size:17px}.dl-sun{width:110px;height:110px;right:24px;top:360px}
.dl-ask{grid-template-columns:1fr;padding:18px;gap:16px}.dl-seg span{font-size:14px}.dl-res{padding:40px 0}.dl-g{grid-template-columns:1fr}.dl-g .lead{padding:26px}.dl-g .lead h3{font-size:32px}.dl-m{grid-template-columns:1fr 1fr}}`;
  const seg = (items, on) => `<div class="dl-seg">${items.map((t) => `<span${t === on ? ' class="on"' : ""}>${t}</span>`).join("")}</div>`;
  const body = `<div class="dl"><div class="dl-sky"><i class="dl-sun"></i><svg class="dl-sea" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40Q180 10 360 40T720 40T1080 40T1440 40V150H0Z" fill="${C["sky-sea"]}" opacity=".55"/><path d="M0 75Q180 45 360 75T720 75T1080 75T1440 75V150H0Z" fill="${C["sky-sea-deep"]}" opacity=".75"/></svg><div class="dl-w"><h2>Pick your day</h2><p>The guide's own title and short intro go here.</p></div></div>
<div class="dl-w dl-ask"><div><b>What kind of day is it?</b>${seg(SKIES.map(([, t]) => t), "Sunset")}</div><div><b>Show me</b>${seg(["Everything", "Free", "Family"], "Everything")}</div></div>
<div class="dl-w dl-res"><h2>4 ideas for sunset</h2><div class="dl-g"><div class="lead"><h3>The best answer first</h3><p>One lead card. A named place uses a real, sourced photograph of it or no picture.</p></div>${["Second idea", "Third idea", "Fourth idea"].map((t) => `<div><h3>${t}</h3><p>Sample text. Facts come from the guide.</p></div>`).join("")}</div></div>
<div class="dl-w dl-m">${SKIES.map(([k, t]) => `<div style="background:${C[k]}">${t}</div>`).join("")}</div></div>`;
  const shared = { group: "Guides", css: [...GUEST, css], body };
  card({ ...shared, file: "guide-day-look.html", name: "Guide day look", subtitle: "Selected Dec 23, 2026 · no page uses it yet · drawn sky, two questions, one lead answer", viewport: [1280, 1640] });
  card({ ...shared, file: "guide-day-look-phone.html", name: "Guide day look, phone", subtitle: "393px · questions stack · one card across", viewport: [393, 1980] });
};
