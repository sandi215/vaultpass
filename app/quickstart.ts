// VaultPass smoke test: authenticate and confirm the tenant session works.
// Run:  T3N_API_KEY=<key> npx tsx quickstart.ts
// Expect: "Connected as: did:t3n:..." + "TenantClient ready."
import { connect } from "./src/connect.js";

const { tenantDid } = await connect();
console.log("Connected as:", tenantDid);
console.log("TenantClient ready.");
