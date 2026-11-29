// VaultPass end-to-end demo: store a record, grant the agent `check` only,
// ask it a yes/no eligibility question, and prove it cannot `store`.
// Run with ORG_DID, AGENT_DID and AGENT_API_KEY exported (see setup-org-agent.ts):
//   T3N_API_KEY=<key> ORG_DID=<org> AGENT_DID=<agent> AGENT_API_KEY=<agent-key> npx tsx demo.ts --store --grant --check
//   T3N_API_KEY=<key> ORG_DID=<org> AGENT_DID=<agent> AGENT_API_KEY=<agent-key> npx tsx demo.ts --try-store   # expect refusal
//   T3N_API_KEY=<key> ORG_DID=<org> AGENT_DID=<agent> AGENT_API_KEY=<agent-key> npx tsx demo.ts --log        # activity log
//
// The example customer is FICTIONAL (examples/customer-id.json in contract/).
// In production the customer is someone else, signed in with their own key.
import { readFile } from "fs/promises";
import {
  getContractVersion,
  getNodeUrl,
  fanOutGrant,
  invoke,
  type BoundGrant,
} from "@terminal3/t3n-sdk";
import { connect } from "./src/connect.js";

const { t3n, tenantDid } = await connect();

const agentDid = process.env.AGENT_DID;
if (!agentDid) throw new Error("set AGENT_DID first — see setup-org-agent.ts");

const tenantId = tenantDid.slice("did:t3n:".length);
const contractName = `z:${tenantId}:vault`;
const contractVersion = await getContractVersion(getNodeUrl(), contractName);

// 1. Store your record (as the customer). A self call needs no grant.
if (process.argv.includes("--store")) {
  const customer = JSON.parse(await readFile("../contract/examples/customer-id.json", "utf8"));
  const stored = await t3n.executeAndDecode({
    contract_id: contractName,
    contract_version: contractVersion,
    function_name: "store",
    input: customer,
  });
  console.log("store:", stored); // { stored: true }
}

// 2. Grant your agent `check` — and nothing else (as the customer).
// Grants expire after 90 days by default — renew them the same way.
if (process.argv.includes("--grant")) {
  await t3n.updateMemberDelegation(
    fanOutGrant<BoundGrant>(
      {
        grantee: agentDid, // the VaultPass agent
        contract_id: contractName, // z:<tid>:vault
        scopes: [], // the vault reads only its own map, no profile paths
        allowed_hosts: [], // the vault makes no outbound calls
      },
      ["check"], // one function; store and forget stay off-limits
    ),
  );
  console.log(`granted ${agentDid} → ${contractName}:check`);
}

// 3. Ask the vault a question (as the agent). The agent doesn't open a
// session — it sends one request with its own API key, naming the customer
// it acts for in pii_did. The call is billed to the AGENT's balance.
if (process.argv.includes("--check")) {
  const result = await invoke({
    baseUrl: getNodeUrl(),
    apiKey: process.env.AGENT_API_KEY!, // the agent's own credential — never your T3N_API_KEY
    request: {
      contract_id: contractName,
      contract_version: contractVersion,
      function_name: "check",
      pii_did: tenantDid, // the customer this call is for — you, here
      input: {
        rules: {
          min_age: 18,
          residency_in: ["ID"],
          kyc_verified: true,
          id_not_expired: true,
          id_type_in: ["national_id_card", "passport"],
          tax_residency_in: ["ID"],
        },
      },
    },
  });
  console.log("check:", JSON.stringify(result));
  // Expect: {"answers":{"id_not_expired":true,"id_type_in":true,"kyc_verified":true,
  //   "min_age":true,"residency_in":true,"tax_residency_in":true}}
}

// 4. Confirm the boundary: the agent was never granted `store`.
if (process.argv.includes("--try-store")) {
  try {
    await invoke({
      baseUrl: getNodeUrl(),
      apiKey: process.env.AGENT_API_KEY!,
      request: { contract_id: contractName, contract_version: contractVersion, function_name: "store", pii_did: tenantDid, input: {} },
    });
    console.log("unexpected: store succeeded");
  } catch (err) {
    console.log("store refused, as expected:", (err as Error).message);
  }
}

// 5. See the call in your activity log (as the organisation admin).
if (process.argv.includes("--log")) {
  const page = await t3n.getActivityLog({ limit: 20, custom: { vault_op: "check" } });
  for (const e of page.entries) {
    console.log(e.caller_type, e.actor, "for", e.on_behalf_of, e.function, e.outcome, e.custom);
  }
}
