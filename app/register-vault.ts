// VaultPass contract registration: upload the compiled VaultPass WASM
// component and create the private `vault` map it stores records in.
// Run:  T3N_API_KEY=<key> npx tsx register-vault.ts --register
//   (re-running is safe: an already-registered version is skipped, and the
//   map ACL is moved to the new contract id when you raise the version.)
//
// Keep the contract_id it prints — T3N returns it only from register.
import { readFile } from "fs/promises";
import { connect } from "./src/connect.js";

const WASM_PATH = "../contract/target/wasm32-wasip2/release/vaultpass.wasm";
const CONTRACT_TAIL = "vault";
const CONTRACT_VERSION = "0.1.0";

const { tenant, tenantDid } = await connect();

const tenantId = tenantDid.slice("did:t3n:".length);
const contractName = `z:${tenantId}:${CONTRACT_TAIL}`;

if (process.argv.includes("--register")) {
  let contractId: number | undefined;
  try {
    const result = await tenant.contracts.register({
      tail: CONTRACT_TAIL,
      version: CONTRACT_VERSION,
      wasm: await readFile(WASM_PATH),
    });
    contractId = result.contract_id; // numeric — needed for the map ACL below
    console.log(`registered ${contractName} as contract id ${contractId} — save it: CONTRACT_ID=${contractId}`);
  } catch (err) {
    // Safe to re-run: this version is already registered, so there's nothing to do.
    if (!/not higher than current version/i.test(String((err as Error).message))) throw err;
    console.log(`${contractName} ${CONTRACT_VERSION} is already registered. To register a new build, raise CONTRACT_VERSION.`);
  }

  if (contractId !== undefined) {
    // Private map, readable and writable only by this contract id.
    // readers is REQUIRED — the KV governor defaults to deny.
    const acl = { writers: { only: [contractId] }, readers: { only: [contractId] } };
    try {
      await tenant.maps.create({ tail: "vault", visibility: "private", ...acl });
      console.log(`created map z:${tenantId}:vault for contract id ${contractId}`);
    } catch (err) {
      // The map is left over from an earlier registration: point it at the new contract id.
      if (!/already.?exists/i.test(String((err as Error).message))) throw err;
      await tenant.maps.update("vault", acl);
      console.log(`map z:${tenantId}:vault already existed — now granted to contract id ${contractId}`);
    }
  }
}
