---
name: verify
description: Check a change to 512austinhome.com by building it, opening the changed pages and trying to break them. Use before every commit or push that touches pages, components, blog posts, data files, styles, lead forms or api/, and whenever William asks "is it safe to push", "test the site" or "check the forms". Not for docs or notes alone.
---

# Verify a 512austinhome change

1. **Run it:** `npm run verify` (about a minute; add paths to open more pages: `npm run verify -- /builders/lennar/`). It works on a snapshot, so it is safe while another session edits the repo. Fix every line under FAILED and run it again. Never edit the script to make a failure go away.
2. **Look at the screenshots** of the pages you changed, phone and desktop (the folder is printed at the end). The script cannot see cramped tables, cut-off text, a wrong photo or an empty section. Gray boxes are maps, videos and Tally forms, blocked on purpose.
3. **Read every line under READ THESE** against the site rules in `~/Desktop/EA Ashley/wiki/reference/512austinhome-site.md`. Prices, offers and dates need a written source; the script cannot tell a wrong number from a right one.
4. **Try to break what you changed.** Open the menu on a phone, use the oldest and the longest entry, an expired offer, a city with one builder, a page with no offers. `npm run preview` plus `playwright-cli` for anything you need to click.
5. **Report** what you ran, what it showed, what you looked at yourself, and what you did not check. If it did not build, give the error.

**Never submit a form on the live site to test it.** It creates a real Follow Up Boss lead and starts the follow-up plans. The Tally forms (/home-value/ step 2, /contact/) are live even on localhost, so never submit those either; the script stops at the Tally step.

**After a push** (only with William's yes): confirm the deploy succeeded with `gh api repos/william-zhang-austin/512austinhome/deployments`, then open one changed page on the live site.

**Keep it honest:** a new lead form goes in the `forms` list in `scripts/verify-site.mjs`. When a bug reaches the live site, add the check that would have caught it.
