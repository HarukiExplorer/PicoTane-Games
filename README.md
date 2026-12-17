# PicoTane Games

This repository hosts the games you can play on [PicoTane](https://github.com/HarukiExplorer/PicoTane). Each new game starts on its own branch. Reviewers can playtest a specific commit before merging the game into `main`.

The [platform repository](https://github.com/HarukiExplorer/PicoTane) contains the web app, generator, and browser player. Keep Cloudflare credentials out of this repository.

## Play a game or review a submission

Follow the [PicoTane quick start](https://github.com/HarukiExplorer/PicoTane#quick-start) to install the platform. Run the development commands from the platform directory.

- **Play a published game.** Run `npm run dev` and choose a game from the [local gallery](http://127.0.0.1:5173/).
- **Review a submission.** [Connect the platform to GitHub](https://github.com/HarukiExplorer/PicoTane#connect-to-github) and run `npm run dev:github`. The default playtest links use [port 5174](http://127.0.0.1:5174/).

Open the playtest link in the pull request and check that the commit matches the version under review. Test the controls, review the content, and inspect the code changes. Once the code owner approves the game and the required checks pass, merging the pull request into `main` adds the game to the public gallery.

## Game files

Each game lives in `games/<id>/` and contains exactly three files.

| File         | Purpose                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------ |
| `game.json`  | Title, description, genre, controls, author, creation date, and optional music and sound effects |
| `game.js`    | Game logic and rendering for the browser player                                                  |
| `cover.webp` | Cover image for the gallery                                                                      |

See the [game API](https://github.com/HarukiExplorer/PicoTane/blob/main/docs/game-api.md) (in Japanese) for input and drawing conventions.

### Audio

An optional `audio` object in `game.json` describes a looping score and short sound effects. The platform synthesizes the sounds from these notes. Version 2 adds stereo arrangements and a spatial motion for each effect. Version 1 scores remain playable. Existing games can keep using `api.sound()`. The same three files and 4 KiB metadata limit apply to every submission.

Review the music and sound effects in the pinned preview alongside the controls. See the [audio design and examples](https://github.com/HarukiExplorer/PicoTane/blob/main/docs/audio.md) and the [audio validator](.github/audio.ts).

### Validate the library

Run the following command from the root of **this repository** with Node.js 24.

```sh
node .github/verify.mjs
```

The validator checks file names, formats, sizes, metadata, and JavaScript syntax without running game code. **Never execute a submitted game directly in Node.js.** Use the platform's sandboxed browser player for playtesting.

## How web submissions work

Run these commands from the **PicoTane platform directory**. In either GitHub mode, confirming a submission starts the [Make a game](.github/workflows/generate.yml) workflow and creates or updates a public pull request.

| Command                 | What happens                                                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev:github`    | Starts the web app in template mode. No AI key is required.                                                                                                                                |
| `npm run dev:github-ai` | Starts the web app in AI mode. This mode requires `OPENAI_API_KEY` in the [Actions secrets for PicoTane-Games](https://github.com/HarukiExplorer/PicoTane-Games/settings/secrets/actions). |
| `npm run github:check`  | Runs a template build and browser playtest in GitHub Actions with `check_only` enabled. It skips AI generation and creates no branch or pull request.                                      |

The platform tracks each submission by request ID and workflow run ID. A read-only job builds and playtests the game. A separate job writes the three validated files to a dedicated branch and opens a pull request.

Revisions add commits to the same pull request. Each playtest link points to one commit, so earlier links still open the version they originally referenced. A human code owner reviews the submission. The workflow never approves its own pull requests.

For details, see the [GitHub Actions integration guide](https://github.com/HarukiExplorer/PicoTane/blob/main/docs/github.md) (in Japanese).

## Repository rules

- Changes to `main` require a pull request and a passing `verify` check. Changes under `games/` also require approval from the [code owner](.github/CODEOWNERS).
- Generated pull requests use `games/<id>` branches, where `<id>` is a 24-character hexadecimal game ID. Each pull request may change only that game's three files.
- Dependabot checks for GitHub Actions updates weekly. This repository has no npm dependencies.

See [ARTWORK.md](ARTWORK.md) for the original game covers and how they were made.
