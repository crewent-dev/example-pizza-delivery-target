/** インメモリ店舗状態（単一プロセス・題材用） */

/** @type {{ openHour: number, closeHour: number, minimumOrder: number, prepMinutes: number, deliveryMinutes: number, deliveryAreas: string[] }} */
export const defaultStoreSettings = {
  openHour: 11,
  closeHour: 22,
  minimumOrder: 1500,
  prepMinutes: 15,
  deliveryMinutes: 20,
  deliveryAreas: ["1000001", "1000002", "1000003", "1500001", "1500002"],
};

export const memory = {
  /** @type {typeof defaultStoreSettings} */
  storeSettings: { ...defaultStoreSettings, deliveryAreas: [...defaultStoreSettings.deliveryAreas] },
  /** @type {Map<string, { id: string, name: string, category: string, availability: string, prices?: object, price?: number }>} */
  menuItems: new Map(),
  /** @type {Map<string, { id: string, name: string, extraPrice: number, availability: string }>} */
  toppings: new Map(),
  /** @type {object[]} */
  orders: [],
  /** @type {Map<string, object>} */
  deliveries: new Map(),
  nextOrderSeq: 1,
};

export function clearMemory() {
  memory.menuItems = new Map();
  memory.toppings = new Map();
  memory.orders = [];
  memory.deliveries = new Map();
  memory.nextOrderSeq = 1;
  memory.storeSettings = {
    ...defaultStoreSettings,
    deliveryAreas: [...defaultStoreSettings.deliveryAreas],
  };
}