export const packagePrices = {
  scuba: 2499,
  dinnerCruise: 1499,
  dudhsagar: 1999,
  southGoa: 999,
  goaHoliday: 6500,
} as const;

export function formatPackagePrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}
