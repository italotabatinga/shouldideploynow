# [Should I deploy now?](https://shouldideploy.now)

**Yes.** Even on a Friday at 5 PM.

Inspired by [shouldideploy.today](https://shouldideploy.today), which might tell you to wait until Monday. We disagree. If you're afraid to deploy on Friday, you have bigger problems.

## Terminal

Use the homepage for big green letters or `/api/cli` for a single line.

```sh
curl https://shouldideploy.now
curl 'https://shouldideploy.now/api/cli?lang=pt&tz=America/Sao_Paulo'
```

## API

All endpoints accept `lang` (English `en`, Portuguese `pt`, Spanish `es`, Chinese `zh`), `tz` (IANA time zone), and `date` (`YYYY-MM-DD`). Defaults are English, UTC, and the current time. Set `date` to get a message for noon on that calendar day.

`GET /api?date=2026-12-18` returns JSON:

```json
{
  "timezone": "UTC",
  "date": "2026-12-18T00:00:00.000Z",
  "shouldideploy": true,
  "message": "Friday deploys build character."
}
```

`GET /api/cli` returns `[shouldideploy] YES: <message>`. Both endpoints return HTTP 400 for an invalid date or time zone.

## README badge

![Should I deploy?](https://shouldideploy.now/api/badge)

```md
![Should I deploy?](https://shouldideploy.now/api/badge)
```

The SVG badge shows the answer and a shortened message. Choose `style=flat` (default), `flat-square`, or `for-the-badge`.

## Slack

1. [Create a Slack app](https://api.slack.com/apps) from scratch.
2. Under **Slash Commands**, add `/shouldideploy` with `https://shouldideploy.now/api/slack` as the request URL. Append `?lang=pt` for Portuguese, for example.
3. Install the app in your workspace.

Run `/shouldideploy` or `/shouldideploy America/Sao_Paulo` to post the answer in the channel. Only you see errors.

## Development

The site and API run on a single Cloudflare Worker.

```sh
npm ci
npm run dev
npm test
npm run typecheck
```

Run `npm run og` after changing a page title to regenerate the social previews. Run `npm run deploy` after authenticating with Cloudflare.
