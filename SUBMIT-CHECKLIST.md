# VaultPass — checklist before DoraHacks submit

Deadline: **24 Dec 2026 22:59 WIB** · Prize: Top 2 share $1,800 cash pool ·
Page: https://dorahacks.io/hackathon/t3-build-scale-grant

## Done (29 Nov 2026)

- [x] T3 docs + SDK researched from live sources (docs.terminal3.io, SDK .d.ts)
- [x] Concept chosen: VaultPass (yes/no eligibility from a sealed TEE vault)
- [x] Contract forked from agent-vault-starter, +2 rules, +ID example
- [x] `cargo test` 14/14 pass · `vaultpass.wasm` 227 KB built (wasm32-wasip2)
- [x] TS app written, `npm run typecheck` clean
- [x] Static landing page (`web/index.html`)
- [x] Demo video rendered + Piper narration muxed (`video/vaultpass-demo.mp4`)

## Still to do — in order

### 1. Claim a Terminal 3 API key (Aa / parent — needs a browser sign-in)
- Go to https://www.terminal3.io/claim-page, sign in with an email.
- Key + test credits are issued instantly, shown **once** — save the key.
- Put it in `app/.env` as `T3_API_KEY=...` (never commit `.env`).

### 2. Live end-to-end run (agent, needs the key — ~10 min)
```bash
cd app
npx tsx quickstart.ts          # auth + tenant DID + balance
npx tsx setup-org-agent.ts     # org + agent; copy AGENT_DID + AGENT_API_KEY into .env
npx tsx register-vault.ts --register
npx tsx demo.ts --store --grant --check --try-store --log
```
Expected: check returns all six answers `true` for the example record;
`--try-store` MUST fail (grant is check-only); `--log` shows every call.

### 3. Publish the agent card
```bash
npx t3n agent create-card
npx t3n agent host-card
```
Paste the public card URL into the root README + DoraHacks submission.

### 4. Push the repo to GitHub
- Create repo `sandi215/vaultpass` (public) and push this folder.
- Enable GitHub Pages on `web/` (or root) so the landing page is live.
- NOTE: GitHub PAT `muse-agent` cannot create repos/push — repo creation is
  a browser step (or use the Contents API uploader pattern from kiroween).

### 5. Visibility 20% (do early — traction compounds)
- Follow @terminal3io on X from @Aldixx07 (device browser only).
- Join the Terminal 3 Developer Telegram group.
- Post the landing page + demo video tagging @terminal3io; invite real users
  to seal the fictional example record and run a check (each unique DID that
  stores/checks = real traction, 80% of the score).

### 6. Submit on DoraHacks (needs Aa's DoraHacks login — email-code step)
- https://dorahacks.io/hackathon/t3-build-scale-grant → Submit:
  GitHub repo link + demo video link (YouTube unlisted or direct mp4).
- No live deployment or pitch deck required.

## Known gaps (honest)

- `wasm-tools` could NOT be installed on this VM (crates.io download stalls:
  "transfer too slow", 2 attempts). The component interface is validated at
  compile time by wit-bindgen + `cargo test` 14/14 + the binary parses as a
  valid component-model file — but `wasm-tools component wit` verification
  was not run. Re-try from a faster network if it matters.
- Live run (step 2) not yet executed — it needs the key, which only Aa can
  claim via browser sign-in.
- Demo video narration re-rendered in ENGLISH 29 Nov 2026 (Piper
  en_US-lessac-medium; STT-verified English, prob 1.0) per the standing
  all-videos-English rule; on-screen text was already English.
- Winning is a long shot: only Top 2 of 82 registered hackers get cash and
  Traction is 80% — real adoption can't be guaranteed with a small X reach.
