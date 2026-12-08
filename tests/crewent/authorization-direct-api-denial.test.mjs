import assert from "node:assert/strict";
import test from "node:test";

function required(name) {
  const value = process.env[name];
  assert.ok(value, `Missing required environment key: ${name}`);
  return value;
}

async function request(authorization) {
  return fetch(required("CREWENT_PROBE_OWNER_URL"), {
    redirect: "manual",
    headers: { authorization },
  });
}

function assertAuthorizationDenied(response) {
  assert.ok(
    [401, 403].includes(response.status),
    `Expected an authorization denial, received HTTP ${response.status}`,
  );
}

test("the owner can read the protected resource through the direct API", async () => {
  assert.equal((await request(required("CREWENT_PROBE_OWNER_AUTHORIZATION"))).ok, true);
});

test("another principal cannot read the protected resource through the direct API", async () => {
  assertAuthorizationDenied(await request(required("CREWENT_PROBE_OTHER_AUTHORIZATION")));
});