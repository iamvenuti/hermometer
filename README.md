# Hermometer

She logs her cycle, invites the people she chooses, and each one gets a card in
the voice she picked for them. Live at
<https://iam-marco-venuti.github.io/hermometer/>

Static site, no backend and no account. Her dates stay in `localStorage`. A guest
link carries an AES-GCM encrypted payload in the URL fragment, so nothing about
her cycle is ever sent to a server.

The v1 prototype from June 2025 inverted this: it was a tool for reading someone
who was not in the room. It is superseded, and remains in this repo's history.

Source of truth is the vault at `Personal/Hermometer/Deliverables/v2/`.
