# Changelog

This history records visitor-facing changes from merged pull requests. Dates use Eastern time. Earlier entries describe what changed at the time, including features that have since been removed.

## 2026-12-25

- Made the Selected Projects cards lead with a large picture of each project, with the name, one short caption, and a link. The description, tech list, and other links now appear on hover, keyboard focus, or the Details button.
- Removed SafeDose, Phantom Audio Lab, and Nearby Awareness from Selected Projects, leaving seven projects.

## 2026-12-08

- Showed the site's own "Page not found" page, with a link back home, when a visitor opens an address that does not exist, instead of the host's plain text error.
- Sent visitors who open `www.rodneygainous.com` to the same page on `rodneygainous.com` with a permanent redirect, so the site no longer serves a second full copy on the www address.
- Added a search description and a canonical link to the SAFE privacy and support pages and the text message signup, privacy, and terms pages. Each description reuses a sentence already on that page.

## 2026-12-07

- Put real pictures on the highlight cards: the AutoFighterPro demo, the install chart, the Safe logo photo, the ScreenHawk screenshot, and the podcast cover.
- Added a scroll of highlights under the homepage portrait, using work, writing, and photo totals already on the site.
- Stopped the SAFE support page at `/safe/support` from requesting a missing `/favicon.ico`, which logged a 404 console error on every visit.
- Stopped browsers from requesting a missing `/favicon.ico` on the homepage and the text message, SAFE privacy, and AI code review pages, which logged a 404 console error on every visit.

## 2026-12-06

- Opened the homepage with a large portrait, and removed the "I build AI products" headline.
- Combined photos that appear on both Unsplash and Pexels into one card, with views and downloads added together and links to both sources. The section totals still add the two platform totals.
- Added the Pexels photos to the Photography section, with a combined Unsplash and Pexels total for views and downloads that refreshes at build time.
- Added direct links for the main homepage sections. A fresh visit to `/#podcast` opens the podcast slide, including after images load. Podcast, Projects, Experience, Writing, and About each have a control that copies that section's link.

## 2026-12-05

- Added a public text message opt-in page at `/sms`, and updated the privacy and terms pages so they list the website form, the in-person script, and email signup.

## 2026-12-04

- Added text message Privacy Policy and Terms and Conditions pages for Gainous Media and Tech Group at `/sms/privacy` and `/sms/terms`.
- Increased the Ask Rodney question field to a 44px touch target on mobile. ([#87](https://github.com/rodneyg/rodney-gainous-site/pull/87))
- Fixed keyboard focus across portfolio slides so the focused slide moves into view and the slide counter updates. ([#86](https://github.com/rodneyg/rodney-gainous-site/pull/86))

## 2026-12-02

- Gave the Ask Rodney question field an accessible name for screen-reader users and made the Send button a 44px touch target on mobile. ([#83](https://github.com/rodneyg/rodney-gainous-site/pull/83))
- Fixed a blank page when the homepage address ended in a malformed section name such as `#%`, and made the Shorts API reject built-in property names such as `constructor` as invalid channels. ([#82](https://github.com/rodneyg/rodney-gainous-site/pull/82))

## 2026-11-30

- Added an accessible name to the Projects search field for screen-reader users. ([#77](https://github.com/rodneyg/rodney-gainous-site/pull/77))
- Removed an outdated résumé PDF from the public site. ([#79](https://github.com/rodneyg/rodney-gainous-site/pull/79))

## 2026-11-29

- Updated the work history to show the Blueprint role ending in October 2026. ([#73](https://github.com/rodneyg/rodney-gainous-site/pull/73))

## 2026-11-25

- Fixed the production build by loading the Tailwind animation plugin through an ES module import. ([#58](https://github.com/rodneyg/rodney-gainous-site/pull/58))

## 2026-11-27

- Fixed links to a section of the homepage (for example `#projects`) so they open the right slide, including when the address changes after the page has loaded. ([#71](https://github.com/rodneyg/rodney-gainous-site/pull/71))
- Changed the Ask Rodney slide to say it gives curated answers instead of calling it an AI assistant, and made question matching use whole words. ([#69](https://github.com/rodneyg/rodney-gainous-site/pull/69))
- Removed the footer note that listed technologies and deploy steps the site does not use. ([#68](https://github.com/rodneyg/rodney-gainous-site/pull/68))
- Removed the draft wording from the Safe privacy policy page so it matches the in-repo policy and states the App Store privacy label is Data Not Collected.

## 2026-11-26

- Added real product screenshots to the project cards for ScreenHawk, SafeDose, SeenClearly, Reddit Post Time Analyzer, Vouch, Phantom Audio Lab, Did TikTok Get Banned? and TempleToss. ([#67](https://github.com/rodneyg/rodney-gainous-site/pull/67))
- Made the Podcast slide media first, with a YouTube episode player, Spotify and Apple episode players, cover art, and the existing listen links and clip thumbnails. ([#66](https://github.com/rodneyg/rodney-gainous-site/pull/66))
- Added 2010 and 2011 AutoFighterPro demo videos to the AutoFighterPro project card. ([#66](https://github.com/rodneyg/rodney-gainous-site/pull/66))
- Added Safe privacy and support pages at `/safe/privacy` and `/safe/support`. ([#64](https://github.com/rodneyg/rodney-gainous-site/pull/64))
- Load YouTube Shorts and Podcast feeds when visitors open those slides, while keeping the bundled clips available. ([#63](https://github.com/rodneyg/rodney-gainous-site/pull/63))
- Updated the Code Review Signal vs Noise research card to link to the current simulation. ([#60](https://github.com/rodneyg/rodney-gainous-site/pull/60))
- Fixed the ScreenHawk Visit link to open the live demo. ([#59](https://github.com/rodneyg/rodney-gainous-site/pull/59))

## 2026-11-25

- Added the Ask Rodney slide, where visitors can type or pick a question and get a curated answer and follow-up suggestions. ([#34](https://github.com/rodneyg/rodney-gainous-site/pull/34))
- Updated the homepage to focus on Rodney's AI products and added three hands-on demos in the AI Research section. ([#50](https://github.com/rodneyg/rodney-gainous-site/pull/50))

## 2026-11-23

- Improved text contrast on YouTube and Podcast thumbnails, in the tech stack, and on experience badges. ([#55](https://github.com/rodneyg/rodney-gainous-site/pull/55))
- Published a static copy of the portfolio on [GitHub Pages](https://rodneyg.github.io/rodney-gainous-site/). ([#54](https://github.com/rodneyg/rodney-gainous-site/pull/54))
- Kept the portfolio visible when the live YouTube or Podcast Shorts feed contains invalid entries. The site shows valid Shorts from the feed or uses bundled videos if none are usable. ([#53](https://github.com/rodneyg/rodney-gainous-site/pull/53))

## 2026-11-21

- Gave the mobile navigation dialog a screen-reader name and made its close button easier to tap. ([#51](https://github.com/rodneyg/rodney-gainous-site/pull/51))
- Updated the portfolio's search and social sharing previews and added homepage analytics that omit query strings and fragments from the recorded page URL. ([#49](https://github.com/rodneyg/rodney-gainous-site/pull/49))
- Turned the homepage into a horizontal slide deck with swipe, arrow-key, and button navigation. Links to individual sections still jump to the matching slide. ([#44](https://github.com/rodneyg/rodney-gainous-site/pull/44))

## 2026-11-20

- Added Slow Burn and Approver in the Footer to AI Research, with links to their demos and source. ([#47](https://github.com/rodneyg/rodney-gainous-site/pull/47), [#46](https://github.com/rodneyg/rodney-gainous-site/pull/46), [#45](https://github.com/rodneyg/rodney-gainous-site/pull/45), [#43](https://github.com/rodneyg/rodney-gainous-site/pull/43))
- Added a Work with me link in Projects that jumps to Contact. ([#42](https://github.com/rodneyg/rodney-gainous-site/pull/42))
- Added a Visit link and icon to the existing ScreenHawk card and updated the SeenClearly Visit link. ([#41](https://github.com/rodneyg/rodney-gainous-site/pull/41), [#40](https://github.com/rodneyg/rodney-gainous-site/pull/40))
- Brought the live portfolio layout to main, including the interactive introduction, podcast, YouTube Shorts sorted by views, Unsplash photos, and Code Review Signal vs Noise demo. Refreshed the Projects and AI Research cards, and replaced the standalone blog with a Writing section that links to Medium. ([#39](https://github.com/rodneyg/rodney-gainous-site/pull/39))
- Updated the SafeDose Visit link and added Nearby Awareness and Phantom Audio Lab cards on the release branch. These changes reached main with the live portfolio layout. ([#35](https://github.com/rodneyg/rodney-gainous-site/pull/35))

## 2025-12-31

- Added the Blueprint Bryan Johnson Staff Software Engineer role to the work history. ([#29](https://github.com/rodneyg/rodney-gainous-site/pull/29))

## 2025-10-08

- Moved Projects higher on the homepage. ([#27](https://github.com/rodneyg/rodney-gainous-site/pull/27))

## 2025-10-06

- Added a blog with an index and individual article pages. ([#25](https://github.com/rodneyg/rodney-gainous-site/pull/25))
- Set the initial light or dark theme by local time when no preference was saved. The manual toggle remained available. ([#21](https://github.com/rodneyg/rodney-gainous-site/pull/21))
- Updated the JustTalk link to justtalkgpt.com. ([#23](https://github.com/rodneyg/rodney-gainous-site/pull/23))

## 2025-10-04

- Added JustTalk, a voice transcription tool, to Projects. ([#19](https://github.com/rodneyg/rodney-gainous-site/pull/19))
- Updated the Safe work history title to Founder & Principal Engineer. ([#17](https://github.com/rodneyg/rodney-gainous-site/pull/17))

## 2025-08-27

- Added LiftAI, a fitness planning app, to Projects. ([#15](https://github.com/rodneyg/rodney-gainous-site/pull/15))

## 2025-08-19

- Added dark mode, mobile navigation, project filters, and updated animations. ([#13](https://github.com/rodneyg/rodney-gainous-site/pull/13))

## 2025-08-15

- Added a portrait to the homepage introduction. ([#11](https://github.com/rodneyg/rodney-gainous-site/pull/11))
- Simplified the layout and typography across the homepage. ([#9](https://github.com/rodneyg/rodney-gainous-site/pull/9))
- Added an animated work history timeline and linked to it from navigation. ([#7](https://github.com/rodneyg/rodney-gainous-site/pull/7))

## 2025-05-27

- Redesigned the Tech Stack and Methods section as cards. ([#4](https://github.com/rodneyg/rodney-gainous-site/pull/4))

## 2025-05-26

- Added a homepage technology stack and a technology list on project cards. ([#2](https://github.com/rodneyg/rodney-gainous-site/pull/2))
