
import { createHmac, randomUUID } from "node:crypto";

const secret = process.env.ONTECH_WEBHOOK_SECRET;

if (!secret) {
  throw new Error("ONTECH_WEBHOOK_SECRET is missing");
}

// Match Python's json.dumps(payload, sort_keys=True)
function pythonJSON(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(pythonJSON).join(", ")}]`;
  }

  const keys = Object.keys(value).sort();

  return `{${keys
    .map(
      (key) =>
        `${JSON.stringify(key)}: ${pythonJSON(value[key])}`
    )
    .join(", ")}}`;
}

// Select the timestamp test from the command line.
const timestampTest = process.argv[2] ?? "valid";

const timestampTests = {
  missing: undefined,

  invalid: "not-a-timestamp",

  expired: new Date(
    Date.now() - 49 * 60 * 60 * 1000
  ).toISOString(),

  future: new Date(
    Date.now() + 6 * 60 * 1000
  ).toISOString(),

  valid: new Date(
    Date.now() - 60 * 1000
  ).toISOString(),
};

if (!Object.hasOwn(timestampTests, timestampTest)) {
  throw new Error(
    `Unknown timestamp test: ${timestampTest}`
  );
}

const headerTimestamp = timestampTests[timestampTest];

// Existing local test payment.
const transactionId =
  "OP-LOCAL-FAIL-bcc0912d-3204-4929-a09b-504fa3fbb41d";

// Signed payload timestamp remains valid.
const payloadTimestamp = new Date().toISOString();

const payload = {
  amount: 2,
  app_reference:
    "ODINI-EVT-43e016a6-03ce-453d-8499-938a937380f2-1",
  currency: "ZMW",
  event: "payment.success",
  nonce: randomUUID(),
  status: "success",
  timestamp: payloadTimestamp,
  transaction_id: transactionId,
};

const rawBody = JSON.stringify(payload);

// Generate HMAC SHA256 signature.
const signature = createHmac("sha256", secret)
  .update(pythonJSON(payload), "utf8")
  .digest("hex");

// Construct headers.
const headers = {
  "Content-Type": "application/json",
  "X-Webhook-Signature": signature,
  "X-Gateway-Event": payload.event,
  "X-Transaction-ID": transactionId,
  "X-Webhook-Nonce": payload.nonce,
};

// Only add the timestamp header when the test requires it.
if (headerTimestamp !== undefined) {
  headers["X-Webhook-Timestamp"] = headerTimestamp;
}

// Diagnostic information.
console.log("--------------------------------");
console.log("ONTECH WEBHOOK LOCAL TEST");
console.log("--------------------------------");
console.log("Timestamp test:", timestampTest);
console.log("Payload timestamp:", payloadTimestamp);
console.log("Header timestamp:", headerTimestamp ?? "OMITTED");
console.log(
  "Header timestamp included:",
  headerTimestamp !== undefined
);
console.log("Nonce:", payload.nonce);
console.log("--------------------------------");

// Send request to LOCAL Next.js server.
const response = await fetch(
  "http://localhost:3000/api/webhooks/ontech",
  {
    method: "POST",
    headers,
    body: rawBody,
  }
);

console.log("HTTP Status:", response.status);
console.log("Response:", await response.text());
console.log("Replayed Nonce:", payload.nonce);
console.log("Replayed Transaction ID:", transactionId);
console.log("--------------------------------");
