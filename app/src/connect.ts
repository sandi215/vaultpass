// Shared T3N connection for the VaultPass app scripts.
// Pattern from the Terminal 3 ADK docs: Quickstart (auth) + Set Up Dev Env
// (TenantClient). The API key comes ONLY from the environment — never from a
// file. Claim one at https://www.terminal3.io/claim-page (sign in with your
// work email; the key is shown once, copy it before you leave the page).
import {
  T3nClient,
  TenantClient,
  setEnvironment,
  loadWasmComponent,
  resolveTrustAnchor,
  eth_get_address,
  metamask_sign,
  createEthAuthInput,
  getNodeUrl,
} from "@terminal3/t3n-sdk";

setEnvironment("testnet"); // switch to "production" when you go live

export async function connect() {
  const T3N_API_KEY = process.env.T3N_API_KEY;
  if (!T3N_API_KEY) {
    throw new Error(
      "set T3N_API_KEY first — claim one at https://www.terminal3.io/claim-page",
    );
  }

  const wasmComponent = await loadWasmComponent(); // all crypto runs inside this component
  const address = eth_get_address(T3N_API_KEY);

  const t3n = new T3nClient({
    // Verifies you are really talking to a genuine T3N enclave.
    trustAnchor: await resolveTrustAnchor("testnet"),
    wasmComponent,
    handlers: {
      EthSign: metamask_sign(address, undefined, T3N_API_KEY),
    },
  });

  await t3n.handshake();
  const did = await t3n.authenticate(createEthAuthInput(address));
  const tenantDid = did.value; // did:t3n:... — never hardcode or derive this

  const tenant = new TenantClient({
    t3n,
    baseUrl: getNodeUrl(),
    tenantDid,
  });
  await tenant.tenant.me(); // throws if something is wrong

  return { t3n, tenant, tenantDid };
}
