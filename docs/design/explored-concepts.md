# Explored concepts: December 2026 winners

Two directions that won their round with a fresh judge in December 2026. Both are
**explored**: a working preview exists and Sawyer has not chosen either for the live
site. Borrow the idea, then make a new version for the page at hand. Neither preview's look, copy
or facts are approved. The preview links are private to Sawyer.

## Cross off what you cannot stand

- **For:** a guide whose honest answer is "it depends what bothers you", such as when to visit.
- **Idea:** open with the answer (May or November) and its catch. The reader then
  crosses off what they can't stand, and the months that fail drop out.
- **Keep:** when every month is ruled out, say which dislike to give up. Never show an empty result.
- **Preview:** [guide concept](https://claude.ai/artifact/SfYqcvATiYWCrfDRbMZa3T), 86 out of 100.
  A hidden page preview is held in
  [the Site pull request](https://github.com/uncfreak1255-code/seascape-vacations-site/pull/1327).

## Judge the review before you ask for one

- **For:** the owner inquiry form, where an owner must trust us before handing over an address.
- **Idea:** show an example review first, then a short request form. The example has two parts:
  what a listing link alone reveals, and the fee math added once the owner sends bookings and payouts.
- **Keep:** any sample is clearly labeled as a sample. Owner proof comes only from
  `src/_data/ownerProofAssets.json`.
- **Preview:** [owner form concept](https://claude.ai/artifact/W4gFYRXvzP8XRbsfyyCr1K), 84 out of 100.
- **Built:** December 2026 on `/property-management/`, as two photos (photo 1 now, photo 1 after) directly below the photo, headline and button, and the form unchanged. A third round the same day filled the first screen with the home photo and closed on another. On December 29 Sawyer asked for the clean, simple feel of the leading managers, so the closing photo, the blue band and the large fee figures came out, and a second pass that day cut the wording to short headings and labels; a hero address box had already been rejected. Sawyer chose that order over opening with the example. See `docs/briefs/2026-12-owner-page-example-review.md`.
- **Removed:** December 29, before it shipped. Sawyer did not understand it: two photos of one real home, called before and after, then labeled made up. It sold nothing. Do not rebuild it without a real listing we changed and its owner's yes.
- **Dropped, then built:** an address box in place of the hero button. Sawyer said on December 29 that he liked a leading manager's first screen with one, and an empty box still opens the form. The judge who ranked that page first still said to take it out, because asking for an address first is what a wary owner fears.
