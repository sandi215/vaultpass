# VaultPass app — TypeScript CLI on the Terminal 3 SDK

Everything here runs against the **T3 testnet** with free test credits.
No payment, no server, no deployment.

## Prerequisites

- Node 24+ (`node --version`)
- A Terminal 3 API key — claim it free, self-serve, no approval wait:
  sign in with your email at **https://www.terminal3.io/claim-page**.
  The key + test credits are issued instantly and shown **once** — save it.
- (Contract rebuild only) Rust 1.100+ with target `wasm32-wasip2`
  (`~/.cargo/bin` on this VM).

## Setup

```bash
cd app
npm install
cp .env.example .env   # then paste your key: T3_API_KEY=...
```

`.env` is gitignored — never commit the key.

## Run (in order)

```bash
# 1. Sanity check — auth, tenant DID, balance
npx tsx quickstart.ts

# 2. Create org + agent, fund the agent 5 credits
#    Prints AGENT_DID and AGENT_API_KEY (once!) — copy both into .env
npx tsx setup-org-agent.ts

# 3. Register the vault contract (tail `vault` v0.1.0) + private map ACL
npx tsx register-vault.ts --register

# 4. Demo the whole flow against the fictional example record
#    (examples/customer-id.json — "Budi Contoh", Jakarta, KTP, IDR)
npx tsx demo.ts --store        # seal the example record in your vault
npx tsx demo.ts --grant        # grant the agent check-only access
npx tsx demo.ts --check        # verifier asks; answers are booleans only
npx tsx demo.ts --try-store    # agent tries to store — MUST FAIL (scoped grant)
npx tsx demo.ts --log          # tamper-evident activity log of every call
```

Expected check output: all six answers `true` for the example record
(`min_age`, `residency_in`, `kyc_verified`, `id_not_expired`,
`id_type_in`, `tax_residency_in`).

## Typecheck

```bash
npx tsc --noEmit --target es2022 --module nodenext \
  --moduleResolution nodenext --skipLibCheck --types node \
  quickstart.ts setup-org-agent.ts register-vault.ts demo.ts src/connect.ts
```

## Publish the agent card (after the live run)

```bash
npx t3n agent create-card   # ERC-8004 agent card (DID, endpoint, capabilities)
npx t3n agent host-card     # host it publicly on T3N
```

Paste the card URL into the repo README and the DoraHacks submission.

## How the pieces fit

| File | What it does |
|---|---|
| `src/connect.ts` | SIWE auth + `TenantClient` from `T3_API_KEY` |
| `quickstart.ts` | Tenant DID, balance, node URL |
| `setup-org-agent.ts` | `createOrganisation` → `createAgent` → `fundAgent(5)` |
| `register-vault.ts` | `tenant.contracts.register` (WASM tail) + private map ACL, contract-only |
| `demo.ts` | store / grant (fan-out, `check` only) / invoke check / negative test / activity log |
| `agent-card.template.json` | ERC-8004 card — fill DID + endpoint after step 2 |

Contract rules live in `../contract/src/lib.rs` (fork of the official
`agent-vault-starter`, + `id_type_in` and `tax_residency_in`).
Contract tests: `cd ../contract && cargo test` — 14/14 pass.
WASM: `cargo build --target wasm32-wasip2 --release` — `vaultpass.wasm` 227 KB.

## Traction plan (80% of the score)

1. Publish the landing page (`../web/index.html`) via GitHub Pages.
2. Post from @Aldixx07 tagging @terminal3io: invite people to seal the
   **fictional example record** and run a check — every unique DID that
   stores/checks consumes real credits and counts as adoption.
3. Join the Terminal 3 Developer Telegram group; follow @terminal3io on X
   (Visibility 20%).
4. Iterate: add the rule verifiers actually ask for next (e.g. `min_balance`,
   `country_not_in`).

No fake usage, no spam — only real people running real checks.
