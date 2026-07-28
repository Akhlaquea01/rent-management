export const SHOP_NUMBER_RE = /^(\d+)(?:-(\w+))?$/;

export interface ParsedShopNumber {
  number: number;
  suffix: string;
}

export function parseShopNumber(shopNum: string): ParsedShopNumber {
  const match = shopNum.match(SHOP_NUMBER_RE);
  return {
    number: match ? parseInt(match[1], 10) : 0,
    suffix: match?.[2] || "",
  };
}

export function compareShopNumbers(a: string, b: string): number {
  const shopA = parseShopNumber(a);
  const shopB = parseShopNumber(b);

  if (shopA.number !== shopB.number) {
    return shopA.number - shopB.number;
  }

  return shopA.suffix.localeCompare(shopB.suffix);
}

export function sortByShopNumber<T>(items: T[], getShop: (item: T) => string): T[] {
  return items.sort((a, b) => compareShopNumbers(getShop(a), getShop(b)));
}
