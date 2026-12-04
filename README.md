# RPG Wiki Builder

Fills out the **RPG World Wiki** Obsidian vault one small step at a time. Pick a page, answer a few questions, tap **Copy page**, paste it into Obsidian. Works offline.

**Three ways to run it, all the same page:** the Claude artifact, the Android app (`RPGWikiBuilder.apk`) and the Windows app (`RPGWikiBuilder-Setup.exe` to install, or `RPGWikiBuilder.exe` to run without installing). All three are under Releases. The phone and PC apps read and write your vault folder directly; point both at the same synced vault and they share everything.

**No Obsidian needed.** With nothing chosen, the phone and PC apps keep the whole world in their own folder (`Documents/RPG Wiki Builder/World` on a PC), as the same Markdown notes. Tools has a button to use a folder of your own instead, such as an Obsidian vault, and to switch back.

**Phone and PC sync** through one private GitHub repository (Tools, Sync phone and PC). Each device keeps a full copy and works offline. A sync brings down what changed elsewhere, sends up what changed here as one commit, and carries deletions both ways (removed notes are copied to `.trash` first). A note changed on both devices keeps both versions, the spare marked "(other version…)". Level and quests cross over too. If a sync would remove more than a quarter of the notes on either side it stops and asks. The access token stays on the device and is sent only to api.github.com. Sync runs when the app opens, about forty seconds after you change something, when you leave the app or come back to it, from the Sync now button, or with `sync` in Play. What syncs: every page and note (pages that only existed inside the app are written out as notes first), Obsidian `.base` and `.canvas` files, your own page types, page-name codes and other settings, number-tool figures, and your level, quests and satchel. Not synced: pictures and other attachments, the Play transcript, and where you are standing. Anything that could not be synced is named on the Sync card.

- A **Next step** card always suggests one thing to do, in a sensible order.
- **57 forms**: every template in the vault (zones, races, factions, quests, dungeons, raids, bosses, weapons, classes and so on) and every one-off page (Game Overview, World Overview, Magic and the rule pages under Systems).
- A new page is a name and a few short answers. Everything else sits under **Go deeper** and is optional.
- **Five tabs:** Home (the next step), Wiki (read everything), Play (fill the vault as a text adventure), New (start any kind of page from one screen) and Tools (loose ends, number tools, game export, page names and backup). Every Back link says where it goes.
- **Wiki** shows every note in the vault, laid out like the vault's folders, whether or not the app made it: your pages, the list pages, Home, the blank rule pages, the templates and any note you add yourself. Pages open as wiki articles with a summary line, an infobox of facts, a contents list, tappable links, "What links here" and the folder they live in. Obsidian's live tables are replaced by a list of the pages they would show.
- **Moving around:** a trail across the top (Wiki › World › Zones › Mistfen) where every step is tappable, Previous and Next within a section, recently opened pages on the Wiki's first screen, and Back returns you to the spot you were at. Each section of an article has its own Edit that opens just that part and returns to the article on Save.
- **Page names format themselves.** Type a name the normal way and a new page is saved as a code, a running number and the name in title case, like `Q0001 - The Fall of the Hero`. Every kind of page has its own code and its own count, and the codes can be changed under Page names on Home. Notes you already have are never renamed.
- **Guidance on every step.** Each form opens by saying what the page is for and when it is done, and every question has a short tip on what a good answer does. One tap hides or shows the tips.
- **Number tools** (on the Tools tab): an experience curve, fight length by level band with a single fight to try, item budgets, gold by level band and drop chances. Each recalculates as you type and sends its results to the matching rule page with one tap.
- **Export for the game** (on the Tools tab): turns the pages into `game-data.json`, plus one file per kind when saved into the vault under `Meta/Export`. Every page gets a stable id, links become ids, numbers stay numbers, tables become lists of rows, and every record has the same shape.
- **Play** (its own tab): a console that plays like a text RPG set in your own world, and writes the wiki as you go. It never invents content; it asks, you answer. Every answer is saved to the same pages and vault notes as the forms.
  - **Moving:** `look`, `go <place>`, `out`, `back`, `map`, `road to <place>`, `preview` (the place as a player would read it), `list <kind>`.
  - **Making:** a place, person or thing that does not exist is made when you `go` to it, `talk` to it or `examine` it, already linked to where you stand. `new <kind> <name>` for any kind, `new characters Ann, Bo, Cy` for several. `explore` asks for what a place usually has and this one lacks. `move <thing> here`, `give <quest> to <person>`, `connect <thing>`.
  - **Writing:** blanks are asked as part of the fiction. `fill`, `fill <section>`, `blanks`, `change <word>`, `add <word>`, `describe`, `table <word>` (add, edit and remove lines, asked one column at a time), `set <fact> <value>`, `status`, `alias`, `rename` (fixes every link), `note`, `question`, `rules <name>` for every system page.
  - **People:** `talk`, `ask about <topic>`, a line in "quotes" puts words in their mouth, `fight <creature>`, `accept <quest>`.
  - **As you write:** names of things you have made become links; new Capitalised Names are pointed out so you can make them without losing your place. Start a line with `/` to do something else mid-question. `undo`, `today`, `wonder` (a question no template asks, kept as a note), `save log`. The transcript survives closing the app.
  - **Paths and places:** `enter` walks a dungeon or raid room by room (`next room`, `previous room`, `room 3`); what you make in a room goes into that room. `follow <quest chain>` walks its quests in order and `journey` walks the zones by level, stopping where something is blank. `rumours` lists names mentioned here and not yet written. `progress` shows how complete a place is. `find <word>` searches everything.
  - **Housekeeping:** `unmake <thing>` removes a page (the note is copied to the vault's `.trash` first; `undo` brings it back), `merge <a> into <b>` folds a duplicate into the page you keep and repoints every link, `new creature <name> like <one of yours>` starts from a copy, `chat` keeps a conversation as question and answer, `later` parks a question, `text bigger` / `text smaller`. Things made in a zone take its level range, and moving something takes it off the old place's list.
  - **The game around it:** you are the author walking the world, with a level and a title (Wanderer to World-Maker). Answers, new pages, discoveries and finished pages earn experience; what was already written is counted on arrival. A main quest line leads from the first place to a hundred pages, and whatever the place you stand in lacks becomes side quests in your `journal`. `deeds` are earned by count. Every second arrival the world comes to you: someone with a greeting calls it out, someone without one or a half-written creature asks one question. The ways on are numbered (`1`, `2`, `0` for out), `take` keeps things in a `satchel`, and a bar at the top shows level, progress and open quests. `quiet` hides all of it. None of it writes content.
  - **Colours:** words are coloured by what they are (places, people, creatures, items, quests, lore, peoples, rules, not written yet); tap one for a card that says what it is and offers Go here, Talk, Examine, Fill blanks, Move here or Open page. Wiki links use the same colours.
- **Add many at once** (on New, or "Add several" in a wiki section): a page for every name in a list, with shared facts filled in once.
- **Zone starter kit** (on New): name a zone, its settlement, characters, signature creature, quest chain and quests in one sitting, and get a linked page for each.
- **Progress** (on Home): how many zones, classes, dungeons and so on are written against the sizes set on the Game Overview.
- **Name generator** (on Tools, and a Names button in every form): names built from your naming kits, including new ones in the same sound.
- **Your own page types** (on Tools): add a question, fact or section to any kind of page, or make a whole new kind. The vault's template, list page and table are written to match.
- **Rename to the name format** (on Tools): gives older notes code-and-number names in place and rewrites every link to them, in pages and plain notes alike.
- **Search** covers the name and text of every note in the vault.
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

## The Windows app

`desktop/` is a small Electron shell: `main.js` opens one window on the built page, `preload.js` gives the page `window.Android` (the same bridge the phone app has) and `vault-fs.js` is that bridge on the PC's file system. It cannot read or write outside the vault folder you pick. `node tests/desktop.js` checks the bridge against a real temporary folder. The build opens the real window against a throwaway vault and uses it (`electron . --smoke`) before packaging.

On a wide window the page lays itself out for a PC: the tabs become a sidebar, the Wiki and New indexes run in two columns, and Play gets a panel beside the console showing where you are, who is here, what you are looking at and your journal. The Windows app draws its own dark title bar and has a right-click menu with spelling suggestions.

Keys: Ctrl 1 to 5 switch tabs, typing anywhere in Play goes to the console, Alt+Left or the mouse back button goes back, Ctrl + and Ctrl - zoom, Ctrl 0 resets, F11 is full screen. The app is not code-signed, so Windows shows a "Windows protected your PC" notice the first time: More info, then Run anyway.
