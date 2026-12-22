# Usage Traffic Light for Gemini

**Never hit your Gemini limit by surprise.** See how much of your Google Antigravity quota you have used, right in the VS Code status bar.

![Demo: the status bar goes from green to yellow to red as the limit fills up](images/demo.gif)

## One look is enough

| You see | It means |
| --- | --- |
| ![Green status](images/status-green.png) | **Plenty left.** Keep coding. |
| ![Yellow status](images/status-yellow.png) | **Close to the limit.** You have used 75% or more. |
| ![Red status](images/status-red.png) | **Limit reached.** Hover to see when it resets. |

## What you get

- **Your Gemini limit at a glance:** how much of your weekly limit you have used
- **Every model group:** hover to see the other groups too, each with its own limit
- **Reset times:** hover over the status to see when you can continue
- **Always up to date:** refreshes every 5 minutes, or when you click it
- **Costs nothing to run:** checking your limits does not use any of them

## Get started

1. Install the Google Antigravity CLI (`agy`) and sign in with your Google account.
2. Install this extension.
3. Look at the bottom right of VS Code.

## Your data stays yours

The extension asks the Antigravity CLI on your own computer for your limits, with the sign-in it already has. It does not read your login and does not collect any data. The [source code](https://github.com/mk4953/usage-traffic-light-for-gemini) is open for everyone to read.

## Settings

| Setting | What it does |
| --- | --- |
| `geminiUsageStatus.agyPath` | Full path to the Antigravity CLI. Only needed if it is not found automatically. |

---

This is an unofficial extension. It is not made or endorsed by Google.
