import assert from "node:assert/strict";
import test from "node:test";

function required(name) {
  const value = process.env[name];
  assert.ok(value, `Missing required environment key: ${name}`);
  return value;
}

async function request(cookie) {
  return fetch(required("CREWENT_PROBE_OWNER_UI_URL"), {
    redirect: "manual",
    headers: { cookie },
  });
}

function assertAuthorizationDenied(response) {
  const permittedStatuses = [302, 303, 307, 308, 401, 403];
  assert.ok(
    permittedStatuses.includes(response.status),
    `Expected an authorization denial or login redirect, received HTTP ${response.status}`,
  );
  if ([401, 403].includes(response.status)) return;
  const location = response.headers.get("location");
  assert.ok(location, "Expected the denial redirect to include a Location header");
  const redirectLocation = new URL(location, required("CREWENT_PROBE_OWNER_UI_URL")).toString();
  const expectedLocation = new URL(
    required("CREWENT_PROBE_DENIED_UI_LOCATION"),
    required("CREWENT_PROBE_OWNER_UI_URL"),
  ).toString();
  assert.equal(redirectLocation, expectedLocation);
}

test("the owner can open the protected UI route", async () => {
  assert.equal((await request(required("CREWENT_PROBE_OWNER_COOKIE"))).ok, true);
});

test("another principal cannot open the protected UI route", async () => {
  assertAuthorizationDenied(await request(required("CREWENT_PROBE_OTHER_COOKIE")));
});