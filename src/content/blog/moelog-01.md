---
title: "MoeLog 0.1 - Transcending Finality"
description: "The first release of MoeLog: self-hosted error tracking with a sidecar that outlives your app. Bun and Node SDKs with zero dependencies, seven ways a process dies, a server on Postgres or SQLite, and releases that publish themselves with npm provenance."
date: 2026-12-12
author: Sebastian Asprino
cover: /blog/moelog-01/cover.png
coverAlt: "'MoeLog 0.1' in white on charcoal, 'Transcending Finality' in yellow below it, and the moe corp. logo"
song:
  title: Gion3
  artist: HOYO-MiX
  url: https://www.youtube.com/watch?v=SXEIPwtzG5E
tags: [release]
---

MoeLog 0.1 is the first release I am comfortable asking a stranger to install.

The SDK, the sidecar, the server and the dashboard have worked end to end for a while. What was missing was everything around them: the part that lets someone who is not me trust a version number. That is what this release is about.

- [The idea](#the-idea): a process can't report its own death
- [Seven ways to die](#seven-ways-to-die), each with its own signal
- [Bun and Node](#bun-and-node), two SDKs with zero dependencies
- [The server](#the-server), on Postgres or SQLite
- [Releases that publish themselves](#releases-that-publish-themselves), with npm provenance
- [Two licenses, no CLA](#two-licenses-no-cla)
- [What 0.1 is not](#what-01-is-not)

---

From now on, every MoeLog release is named after a song.

The first one is named after [**Gion3**](https://www.youtube.com/watch?v=SXEIPwtzG5E), the lobby theme of **Honkai Impact 3rd** when the first part of its story closed and the next one began. It opens *The Day of Transcending Finality*, the soundtrack of that ending, the one where Kiana, the Herrscher of Finality, closes one story so that another can start.

A 0.1 is a beginning too. And MoeLog exists for the moment right after an ending: when a process dies, something has to still be there to say so. That is the whole project in two words, so this release is **Transcending Finality**.

ー Sebastian

<small>MoeLog is an independent open-source project and is not associated with miHoYo or HoYoverse. I am just a fan of the Honkai series, alright?</small>

## The idea

A process can't report its own death.

A SIGKILL or the kernel's OOM killer does not run your handlers. An event loop that is stuck can't run the code that would warn you it is stuck. And an app that never started never loaded the SDK that would have told you. Any error tracker that lives inside your process inherits those blind spots, however good it is.

So MoeLog splits the work in two:

```mermaid
flowchart TB
    subgraph APP["Your app · Bun or Node"]
        CODE["your code"]
        SDK["MoeLog SDK<br/>ring buffer + heartbeat"]
    end
    DISK[("crash marker<br/>on disk")]
    SIDE["sidecar<br/>a separate process"]
    SRV["MoeLog server"]

    CODE -->|"error() log() event()"| SDK
    SDK -->|"unix socket · NDJSON"| SIDE
    SDK -.->|"written as the<br/>process dies"| DISK
    DISK -.->|"read after the death"| SIDE
    SIDE -->|"HTTPS, with queue and retries"| SRV

    style SIDE fill:#FFE700,color:#2D2A29
```

Your app does no networking. The SDK writes to a local socket and forgets. A **separate process**, the sidecar, persists, retries and uploads. When the app dies, the socket drops, and the sidecar reads the crash markers the SDK left on disk and classifies the death.

It costs almost nothing inside the app. Measured with the server switched off: emitting five errors cost the app **0.62 ms**, and all five arrived on their own when the server came back.

## Seven ways to die

| Situation | How it is detected | Signal |
|---|---|---|
| Error captured by hand | `error(e)` | level 50 event |
| Uncaught exception | `uncaughtExceptionMonitor` + a synchronous disk marker | `app.fatal` |
| Unhandled promise rejection | depends on the runtime (below) | `app.fatal` or an event |
| **Blocked event loop** | the sidecar stops receiving the heartbeat | `app.blocked` / `app.recovered` |
| **Abrupt death** (SIGKILL, OOM, panic) | the socket dropped and there is no exit marker | `app.crashed` |
| Non-zero exit code | exit marker | `app.exited_error` |
| **The app never starts** | `moelog run -- <cmd>` supervises it from outside | `app.failed_to_start` |

The three in bold are the ones no in-process SDK can report on its own. Warning about a blocked event loop would need the loop that is blocked; warning about a SIGKILL would need to be alive; warning that the app never started would need it to have started.

Every one of them has a test that makes an app die that way, under Bun and under Node, against the built packages.

## Bun and Node

```ts
import { init, log, error } from '@moecorp/moelog-bun' // or '@moecorp/moelog-node'

init({ app: 'my-api', release: '1.4.2', env: 'production' })

try {
  await charge()
} catch (e) {
  error(e, { route: '/checkout' })
}
```

The sidecar starts itself the first time, and shuts itself down 120 seconds after its last client is gone.

| Package | What it is | gzip |
|---|---|---|
| `@moecorp/moelog-core` | ring buffer, scope, hooks, dedup, MLWP | 4.0 kB |
| `@moecorp/moelog-sidecar` | the sidecar channel: protocol, transport, daemon, CLI | 3.9 kB + 4.5 kB daemon |
| `@moecorp/moelog-bun` | the Bun layer | 1.3 kB |
| `@moecorp/moelog-node` | the Node layer | 0.95 kB |

Zero third-party dependencies in the whole chain. Every package has a byte budget, and CI fails a pull request that goes over it.

Bun and Node are separate packages because they behave differently at exactly the most delicate point. On Bun, an unhandled promise rejection is printed and the process keeps running with exit code 0, so MoeLog registers the listener, because it is the only way to see it. On Node, the same rejection kills the process, so MoeLog does nothing and lets Node be Node: you get `app.fatal`. A single package would have to lie to one of them.

## The server

The ingest API and the dashboard live in [MoeLog.server](https://github.com/Moe-Corp/MoeLog.server): Elysia and SvelteKit, with a live view over a WebSocket.

```bash
git clone https://github.com/Moe-Corp/MoeLog.server && cd MoeLog.server
export MOELOG_ADMIN_PASSWORD=…   # do not skip this one
docker compose up -d             # Postgres, the API on :3000, the dashboard on :5174
```

Postgres is the default. To try it without installing anything, `bun install && bun run dev` runs the same code on SQLite: same schema, same migrations.

Before the port opens, the server checks the database, its version and its migrations, and stops at the first one that fails, saying which. So `docker compose up` on an empty volume and on a five-month-old one are the same command.

## Releases that publish themselves

This is the part that took the longest, and the reason this is 0.1 and not another alpha.

- **A release is a merged pull request.** release-please keeps a release PR open with the next version and its changelog. Merging it tags the version, creates the GitHub release and publishes the four packages to npm.
- **No npm token exists.** npm trusts the GitHub workflow directly (trusted publishing), and every package ships with a provenance statement that links it to the commit and the build that produced it.
- **CI blocks every pull request**, in the three repositories. In the SDK: types, build, byte budgets and the failure-mode tests. In the server: types, the dashboard build, a license audit, and a boot against an empty Postgres followed by a second boot against the migrated one, which is what every upgrade does. In this website: the type check and the build.

## Two licenses, no CLA

The SDKs that go inside your application are **Apache-2.0**. They were AGPL until a few days ago; Apache-2.0 fits code that lives inside other people's applications. The server is **AGPL-3.0**: use it, self-host it, change it; if you offer a modified version as a service, publish the changes.

There is no CLA. A pull request is licensed under the license of the repository it goes to, and you keep the copyright of what you write.

## What 0.1 is not

Better to read it here than to find out:

- **One user, no projects.** One administrator and ingest keys. Organizations and projects come later.
- **The default admin password is `moelog`**, and it is published. The server warns about it on every boot until you set `MOELOG_ADMIN_PASSWORD`. Set it before anyone else can reach the port.
- **No rate limiting yet**, on ingest or on login. HTTPS is up to your proxy.
- **MLWP v1, the wire protocol, is not frozen.** Until it is, a minor release can change it.
- **No browser SDK yet.** That is the next release.

## What comes next

- **0.2:** the browser SDK, at most 3 kB gzip, and source maps resolved in the dashboard.
- **0.3:** alerts by webhook and Discord, and retention. The goal is five installations by people I don't know, without my help.
- **0.4:** a security floor: no default password, rate limits, secure cookies.

The whole road to 1.0 is on the [project page](/project).

---

MoeLog started from one question: what happens when the thing that should tell you something broke is the thing that broke?

It is one person, competing with tools built by teams over a decade. What makes it different is not the budget; it is that it sees things the others cannot. If you try it, tell me where it lies to you, in the [issues](https://github.com/Moe-Corp/MoeLog.js/issues) or the [discussions](https://github.com/Moe-Corp/MoeLog.js/discussions).

It is the end of the beginning. Let's see what comes after.

ー Sebastian
