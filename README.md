<p align="center">
  <img src="app/icon.svg" width="96" height="96" alt="watch later now logo">
</p>

<h1 align="center">watch later now</h1>

One watch-later list for YouTube, Instagram and X. Paste a link and it saves the title, caption, thumbnail and length, then files it in lists you name. It doesn't download any videos: you watch on the site the link came from.

Self-hosted. One user. Data stays in a SQLite file on your machine.

## Requirements

- [Bun](https://bun.sh)
- [Node.js](https://nodejs.org) 22.13 or newer (Next.js runs on it)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp#installation) on your `PATH`

## Setup

```bash
git clone https://github.com/0xaadesh/watch-later-now
cd watch-later-now
bun run setup
bun run start
```

`bun run setup` asks for a username and password, writes `.env`, installs dependencies and builds. Leave the password blank to have one generated. Add `--yes` to skip the questions.

Open http://localhost:3000 and sign in.

## Docker

No Bun, Node or yt-dlp needed on the host: the image bundles Node 22 and the standalone yt-dlp.

```bash
git clone https://github.com/0xaadesh/watch-later-now
cd watch-later-now
echo "AUTH_PASSWORD=pick-a-password" > .env
docker compose up -d --build
```

Open http://localhost:3000 and sign in as `admin` (set `AUTH_USERNAME` in `.env` to change it). The database and thumbnails live in the `watch-later-now-data` volume. If you leave `AUTH_SECRET` unset, one is generated on first start and kept in that volume, so restarts don't sign you out.

To update the app and the bundled yt-dlp:

```bash
git pull
docker compose build --pull
docker compose up -d
```

For Instagram and X links that need a signed-in account, mount a `cookies.txt` and set `YTDLP_COOKIES` (see the comments in `docker-compose.yml`).

## Configuration

All in `.env`. Restart after a change.

| Variable | What it does |
| --- | --- |
| `AUTH_USERNAME`, `AUTH_PASSWORD` | Sign-in |
| `AUTH_SECRET` | Signs the session cookie. Changing it signs you out |
| `DATA_DIR` | Database and thumbnails. Default `./data` |
| `YTDLP_PATH` | yt-dlp binary. Default `yt-dlp` |
| `YTDLP_COOKIES` | Optional `cookies.txt` for Instagram and X links that need a signed-in account |

## Updating

yt-dlp breaks when platforms change their sites. If links stop saving, update it first: `yt-dlp -U` (or through the package manager you installed it with).

```bash
git pull
bun install
bun run build
```

## Development

```bash
bun run dev
```

Stack: Next.js (App Router), Node's built-in `node:sqlite`, Tailwind CSS, shadcn/ui on Base UI.

## License

[AGPL-3.0](LICENSE). You can self-host, change and share it. If you share a modified version, or run one as a service for other people, you must publish its source under the same license.

Copyright (c) 2026 0xaadesh
