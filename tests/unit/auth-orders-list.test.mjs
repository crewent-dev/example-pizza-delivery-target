import assert from "node:assert/strict";
import test from "node:test";
import { customerEmailForOrdersList, OTHER_CUSTOMER_BEARER } from "../../apps/api/src/auth.mjs";

function fakeContext({ authorization, cookie }) {
  return {
    req: {
      header(name) {
        if (name === "authorization") return authorization;
        if (name === "cookie") return cookie;
        return undefined;
      },
    },
    json(body, status) {
      return { body, status };
    },
  };
}

test("walkthrough-other Bearer is denied on orders list", () => {
  const result = customerEmailForOrdersList(
    fakeContext({ authorization: OTHER_CUSTOMER_BEARER }),
  );
  assert.ok(result.response);
  assert.equal(result.response.status, 403);
});

test("walkthrough-other cookie still lists customer2 orders without Bearer", () => {
  const result = customerEmailForOrdersList(
    fakeContext({ cookie: "session=walkthrough-other" }),
  );
  assert.equal(result.email, "customer2@pizza-delivery.local");
});