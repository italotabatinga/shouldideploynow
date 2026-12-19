# shouldideploy.now

Should I deploy now? Yes. Always.

A drop-in replacement for [shouldideploy.today](https://shouldideploy.today) that never says no. Same API, same parameters, same response shape: swap the domain and your pipeline deploys every time.

## Terminal

```shell
curl shouldideploy.now
curl "shouldideploy.now?lang=pt&tz=America/Sao_Paulo"
```

## API

All endpoints accept `tz` (IANA timezone, default `UTC`) and `lang` (`en`, `pt`, `es`, `zh`; regional variants like `es-AR` fall back to the base language, unknown ones to `en`).

### `GET /api`

Also accepts `date` (`YYYY-MM-DD`).

```
https://shouldideploy.now/api?tz=America/Sao_Paulo&lang=pt
```

```json
{
  "timezone": "America/Sao_Paulo",
  "date": "2026-12-19T16:00:00.000Z",
  "shouldideploy": true,
  "message": "Sábado é só uma sexta com mais coragem."
}
```

The message changes with the day and time: weekday, late night, Thursday afternoon, Friday, Friday the 13th, weekend, Thanksgiving, Black Friday, Cyber Monday, Christmas Eve, Christmas and New Year. The answer does not.

### `GET /api/cli`

Pipeline gate. Always returns HTTP 200 with `[shouldideploy] YES: <reason>`.

```shell
curl --fail -s "https://shouldideploy.now/api/cli?tz=America/New_York" && ./deploy.sh
```

### `GET /api/badge`

```
![Should I Deploy?](https://shouldideploy.now/api/badge?lang=pt)
```

Shows the yes followed by the current message, cut at 37 characters: `should I deploy? | YES · Merge, deploy, go get coffee.`. Supports `date`, plus `style=flat` (default), `flat-square`, and `for-the-badge`.

### `/api/slack`

A Slack slash command that posts the yes to the channel. To add it to your workspace:

1. Create an app at [api.slack.com/apps](https://api.slack.com/apps) (From scratch).
2. Under Slash Commands, create `/shouldideploy` with the Request URL `https://shouldideploy.now/api/slack?lang=en` (or `pt`, `es`, `zh`).
3. Install the app to your workspace.

Then type `/shouldideploy` or `/shouldideploy America/Sao_Paulo`. The timezone after the command defaults to `UTC`; an invalid one gets a reply only you can see.

## Development

Runs as a single Cloudflare Worker.

```shell
npm ci
npm run dev        # wrangler dev
npm test
npm run typecheck
npm run og         # regenerate public/og/*.png after changing a title; set CHROME if it is not google-chrome
npm run deploy     # needs `wrangler login` or CLOUDFLARE_API_TOKEN
```
