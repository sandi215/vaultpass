# VaultPass — private identity vault (T3N tenant contract)

VaultPass is the T3N contract behind the VaultPass agent: prove you're
eligible without showing your papers.

A customer seals a record about themselves (name, date of birth, address, ID
document, KYC status, account and income) inside the T3N enclave. An agent
the customer has granted can ask yes/no questions about it ("over 18?",
"resident in Indonesia?", "KYC verified?", "ID type KTP or passport?") and
gets booleans back. It never sees a value.

Built on the [Terminal 3 ADK walkthrough](https://docs.terminal3.io/developers/adk/get-started/walkthrough/write-contract)
(`agent-vault-starter`); VaultPass renames it and adds two rules for
community gating (`id_type_in`, `tax_residency_in`) plus an Indonesian
example (`examples/customer-id.json` + `examples/rules-id.json` — all data
fictional). Original code is Apache-2.0 — see [LICENSE](LICENSE) and
[NOTICE](NOTICE).

| Function | Who may call it | What it does |
|---|---|---|
| `store` | The customer, for themselves | Validates the record and saves it to `z:<tid>:vault` under the customer's DID |
| `check` | The customer, or an agent they granted | Answers the rules asked with `true` / `false` |
| `forget` | The customer, for themselves | Deletes the customer's record |

## Rules

| Rule | Example | True when |
|---|---|---|
| `min_age` | `18` | The customer is at least this old today |
| `residency_in` | `["ID"]` | The residential address country is in the list |
| `nationality_in` | `["ID"]` | The nationality is in the list |
| `kyc_verified` | `true` | KYC status is `verified` |
| `id_not_expired` | `true` | The ID document expires today or later |
| `min_balance_cents` | `100000` | The account balance is at least this, in minor units |
| `min_monthly_income_cents` | `300000` | Monthly net income is at least this, in minor units |
| `account_open_min_months` | `12` | The account has been open at least this many whole months |
| `employed` | `true` | Employment status is `employed` or `self_employed` |
| `id_type_in` | `["national_id_card", "passport"]` | The ID document type is in the list |
| `tax_residency_in` | `["ID"]` | The tax residency country is in the list |

The flag rules accept only `true`; leave a rule out to skip it.

## Build and test

```bash
rustup target add wasm32-wasip2
cargo test
cargo build --target wasm32-wasip2 --release
# → target/wasm32-wasip2/release/vaultpass.wasm
```

The host interfaces in `wit/deps/` are vendored from the Trinity release
`testnet-v1.0.12` (`host:interfaces@2.4.0`, `host:tenant@2.0.0`), the imports
of the `tenant-base` world. Re-vendor them from the release you deploy to if
it changes.

## License

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE).
