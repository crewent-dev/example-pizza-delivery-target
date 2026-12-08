/**
 * @typedef {"pizza" | "side" | "drink"} MenuCategory
 * @typedef {"on_sale" | "sold_out" | "retired"} MenuAvailability
 *
 * @typedef {Object} CatalogMenuItem
 * @property {string} id
 * @property {string} name
 * @property {MenuCategory} category
 * @property {MenuAvailability} availability
 * @property {{ S?: number, M?: number, L?: number }} [prices]
 * @property {number} [price]
 * @property {string} [regionCode]
 * @property {string} [seasonTag]
 * @property {string} [sku]
 *
 * @typedef {Object} CatalogTopping
 * @property {string} id
 * @property {string} name
 * @property {number} extraPrice
 * @property {MenuAvailability} availability
 */

export {};