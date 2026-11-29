// VaultPass setup: create the organisation, mint the VaultPass agent
// through it, and fund the agent with 5 credits from your own balance.
// Run:  T3N_API_KEY=<key> npx tsx setup-org-agent.ts
//   Set ORG_DID to reuse an existing organisation instead of creating one.
//   Set AGENT_DID to skip agent creation (e.g. re-running after a failure).
//
// The agent's apiKey is shown ONCE — save it to your environment
// (AGENT_API_KEY) immediately; it cannot be recovered.
import { toBaseUnits } from "@terminal3/t3n-sdk";
import { connect } from "./src/connect.js";

const { t3n } = await connect();

let orgDid = process.env.ORG_DID;
if (!orgDid) {
  // Creating an organisation is NOT idempotent — every call makes a new one.
  orgDid = (await t3n.createOrganisation("VaultPass")).value;
  console.log(`organisation created: ORG_DID=${orgDid}`);
} else {
  console.log(`reusing organisation: ORG_DID=${orgDid}`);
}

let agentDid = process.env.AGENT_DID;
if (!agentDid) {
  // Leave out initialCredits: it funds from the organisation's balance,
  // which is zero, so creation would fail. Fund from your own balance below.
  const agent = await t3n.createAgent(orgDid, "VaultPass");
  agentDid = agent.agentDid.value;
  console.log(`agent created: AGENT_DID=${agentDid}`);
  console.log(`agent apiKey (shown ONCE — save it now as AGENT_API_KEY): ${agent.apiKey}`);
} else {
  console.log(`reusing agent: AGENT_DID=${agentDid}`);
}

// 5 credits from your own balance (agents pay for their own calls).
const { seqNo } = await t3n.fundAgent(agentDid, toBaseUnits(5), {
  note: "VaultPass agent seed funding",
});
console.log(`funded agent ${agentDid} with 5 credits (seqNo ${seqNo})`);
console.log(`export ORG_DID=${orgDid} AGENT_DID=${agentDid}`);
