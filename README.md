# RPG Wiki Builder

Fills out the **RPG World Wiki** Obsidian vault one small step at a time. Pick a page, answer a few questions, tap **Copy page**, paste it into Obsidian. Works offline.

- A **Next step** card always suggests one thing to do, in a sensible order.
- **57 forms**: every template in the vault (zones, races, factions, quests, dungeons, raids, bosses, weapons, classes and so on) and every one-off page (Game Overview, World Overview, Magic and the rule pages under Systems).
- A new page is a name and a few short answers. Everything else sits under **Go deeper** and is optional.
- **Read your world like a wiki.** Open any page to read it, tap links to move between zones, quests, characters and items, and see what links to each page. Add a new page from the one you are on and the link is filled in.
- **Search** every page you have written, by name or by its text.
- **Loose ends** lists names you have mentioned but not written, gaps such as a zone with no quests, and level ranges no zone covers.
- **Connect your vault** (phone app): choose the vault folder once. The app reads the pages already in it and saves new ones straight into the right folder, with no copy and paste. If a note changed in Obsidian since the app last saw it, the app asks which to keep. Sections and properties you add by hand in Obsidian are kept.
- Pages you start are remembered on the phone, so you can come back and add more. **Backup** saves all of them to one file and restores them.
- **Ideas** offers three options for any blank, based on what you have already written about your world. In the phone app this needs your own Anthropic API key; the first tap asks for it and it stays on the phone.
- **Save .md** writes the page as a file wherever you choose, and **Send this page straight to Obsidian** opens Obsidian with the page ready.

## Install on an Android phone
Open **Releases**, tap `RPGWikiBuilder.apk`, then open it to install. A newer build installs over the old one and keeps your pages.

## Files
- `src/index.html` the page, identical to the Claude artifact.
- `src/app-shim.js` the phone-only helper for Ideas, Save .md, copying and the vault folder.
- `node build.js` combines the two into `rpg-wiki-builder.html`, the single file the APK is built from. You can also open it in any browser.
- `.github/workflows/build.yml` builds `RPGWikiBuilder.apk` and posts it under **Releases** on every push.
- `tests/check.js` runs before every build. Run: `node tests/check.js`
