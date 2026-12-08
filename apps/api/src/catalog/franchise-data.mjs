let franchiseMenuPromise;
let postalAreasPromise;

export function loadFranchiseMenuModule() {
  if (!franchiseMenuPromise) {
    franchiseMenuPromise = import("../../../../data/catalog/franchise-menu.mjs");
  }
  return franchiseMenuPromise;
}

export function loadPostalAreasModule() {
  if (!postalAreasPromise) {
    postalAreasPromise = import("../../../../data/catalog/postal-areas.mjs");
  }
  return postalAreasPromise;
}