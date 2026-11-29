# VaultPass — Prove you're eligible without showing your papers

**Terminal 3 Build+Scale Agent Micro Grant (DoraHacks)** — an agent that answers
yes/no eligibility questions from a sealed identity vault. Verifiers get
booleans. They never see your data.

- **Status:** contract + TypeScript app built and tested; live end-to-end run
  still needs a Terminal 3 API key (free, self-serve — see below).
- **Deadline:** 24 Dec 2026 22:59 WIB. Prize: Top 2 builders share a $1,800 cash pool.
- **Landing page:** [`web/index.html`](web/index.html) (static, GitHub Pages-ready).

## The idea in 30 seconds

Crypto communities keep asking for the same proof: over 18? Resident in
Indonesia? KYC verified? ID still valid? Today the answer means sending a
photo of your KTP or passport to a stranger.

VaultPass flips it: you seal your identity record **once** in your own
Terminal 3 vault (a Trusted Execution Environment). A verifier asks yes/no
questions through the VaultPass agent and gets booleans back:

```json
{ "min_age": true, "residency_in": true, "kyc_verified": true,
  "id_not_expired": true, "id_type_in": true, "tax_residency_in": true }
```

No name. No date. No number. The agent can only `check` — the grant is
scoped to that one function, so it can never store, change or delete your record.

## Why this concept

- **Smallest real build:** the official `agent-vault-starter` already implements
  the vault pattern; we forked it and added the two rules a real verifier needs
  (`id_type_in`, `tax_residency_in`) plus an Indonesian example record.
- **A job people actually feel:** age/country gating without doxxing is a
  pain every airdrop hunter, DAO and gig platform knows.
- **Real traction path:** every store/check by a real user consumes T3 credits
  across unique DIDs — exactly what the 80% Traction score measures. No fake
  usage, no spam.
- **Verifiable trust:** public contract code, tamper-evident activity log,
  agent with its own `did:t3n` identity and a public ERC-8004 agent card.

## Layout

```
contract/   Rust → WASM component (wit-bindgen 0.49, wasm32-wasip2)
            fork of github.com/Terminal-3/agent-vault-starter, renamed vaultpass
            + 2 new rules, + Indonesian example record (fictional)
app/        TypeScript CLI (SDK @terminal3/t3n-sdk): connect → org → agent →
            register vault → store/grant/check demo
web/        Static landing page (no external fetches)
```

## Try it (free, testnet)

1. Claim a free test key — sign in with your email at
   <https://www.terminal3.io/claim-page> (key + test credits issued instantly,
   shown once). No approval wait, no payment.
2. `git clone https://github.com/sandi215/vaultpass && cd vaultpass`
3. Follow [`app/README.md`](app/README.md) — one command per step, ~10 minutes.

## What works so far (verified 29 Nov 2026)

- `cargo test` in `contract/`: **14/14 pass** (11 from the starter + 3 new).
- `cargo build --target wasm32-wasip2 --release`: **`vaultpass.wasm` 227 KB** built.
- `tsc --noEmit` in `app/`: **clean** (SDK usage typechecks against
  `@terminal3/t3n-sdk`).
- SDK shapes verified against docs.terminal3.io + the SDK's own `.d.ts` files
  (register, maps, invoke, fan-out grant, activity log, org/agent/fund).

## Not yet done (needs a live key — see `app/README.md`)

- Live end-to-end run: connect → org → agent → register → store → grant →
  check → try-store (must fail) → activity log.
- Public agent card via `t3n agent create-card` / `host-card`.
- Demo video (rendered locally, HyperFrames + Piper).
- DoraHacks submission (GitHub link + video) — needs the user's DoraHacks login.

## Honest note on winning

Traction is 80% of the score and only the Top 2 of 82 registered hackers get
cash. This entry is complete and honest, but real adoption can't be guaranteed
with a small X reach — the traction plan (post the landing page, invite real
users to seal the fictional example, count unique DIDs) is in `app/README.md`.

## License

Apache-2.0. Contract derived from the Terminal 3 `agent-vault-starter`.


**Live agent card (T3N testnet):** https://cn-api.sg.testnet.t3n.terminal3.io/api/agent-card/did:t3n:4bd83acb1f48401fa4f988fea0f90daf44ee4241
