/** @typedef {{ role: string, roleLabel: string, email: string, password: string, session: string }} DevAccount */

/** @type {DevAccount[]} */
export const DEV_USERS = [
  {
    role: "admin",
    roleLabel: "管理者",
    email: "admin@pizza-delivery.local",
    password: "walkthrough-admin-dev",
    session: "walkthrough-admin",
  },
  {
    role: "shop",
    roleLabel: "店舗スタッフ",
    email: "shop@pizza-delivery.local",
    password: "walkthrough-shop-dev",
    session: "walkthrough-shop",
  },
  {
    role: "driver",
    roleLabel: "配達員",
    email: "driver@pizza-delivery.local",
    password: "walkthrough-driver-dev",
    session: "walkthrough-driver",
  },
  {
    role: "driver",
    roleLabel: "配達員2",
    email: "driver2@pizza-delivery.local",
    password: "walkthrough-driver2-dev",
    session: "walkthrough-driver2",
  },
  {
    role: "customer",
    roleLabel: "顧客",
    email: "customer@pizza-delivery.local",
    password: "walkthrough-customer-dev",
    session: "walkthrough-customer",
  },
  {
    role: "customer",
    roleLabel: "顧客2",
    email: "customer2@pizza-delivery.local",
    password: "walkthrough-customer2-dev",
    session: "walkthrough-other",
  },
];

const byEmail = new Map(DEV_USERS.map((u) => [u.email, u]));
const bySession = new Map(DEV_USERS.map((u) => [u.session, u]));

export function authenticateDevUser(email, password) {
  const user = byEmail.get(email);
  if (!user || user.password !== password) return null;
  return user;
}

export function findDevUserBySession(sessionId) {
  if (!sessionId) return null;
  return bySession.get(sessionId) ?? null;
}