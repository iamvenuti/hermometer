# Hermometer

She logs her cycle, invites the people she chooses, and each one gets a card in
the voice she picked for them. Live at
<https://iam-marco-venuti.github.io/hermometer/>

Static site, no backend and no account. Her dates stay in `localStorage`. A guest
link carries an AES-GCM encrypted payload in the URL fragment, so nothing about
her cycle is ever sent to a server.

## What's here

| Path | |
|---|---|
| `index.html` | The whole app: owner side, guest side, cycle engine, share link |
| `content.js` | The content library — 168 lines and 112 suggestions, all first person |
| `sw.js`, `manifest.json`, `icon*` | Installs to a home screen and runs offline |
| `design-system/` | The component library, browsable at [/design-system/](https://iam-marco-venuti.github.io/hermometer/design-system/) |

The design system is a reference, not a source. Nothing is generated from it, so
a token changed there does not move the app until it is changed in `index.html`
as well.

The v1 prototype from June 2025 inverted the whole premise: it was a tool for
reading someone who was not in the room. It is superseded, and remains in this
repo's history.

Source of truth is the vault at `Personal/Hermometer/`. Deploy with
`Deliverables/v2/deploy.sh`.
