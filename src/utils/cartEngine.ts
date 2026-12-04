export interface CartProduct {
  id: string;
  name: string;
  categoryLabel: string;
  price: number;
  image: string;
  alt: string;
}

export interface CartEntry {
  key: string;
  item: CartProduct;
  size: string;
  quantity: number;
}

export interface CartSummary {
  totalItems: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  discountedSubtotal: number;
  shipping: number;
  finalPayable: number;
}

/**
 * Formats Indian Rupee currency cleanly for tabular display (e.g. ₹2,000, ₹1,800).
 */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

/**
 * Adds a clothing item + size into a JavaScript cart array using standard array operations.
 */
export function addItemToCartArray(
  currentCart: CartEntry[],
  item: CartProduct,
  size: string
): CartEntry[] {
  const nextCart = currentCart.map((entry) => ({ ...entry }));
  const key = `${item.id}__${size}`;
  const existingIndex = nextCart.findIndex((entry) => entry.key === key);

  if (existingIndex >= 0) {
    nextCart[existingIndex].quantity += 1;
  } else {
    nextCart.push({
      key,
      item,
      size,
      quantity: 1,
    });
  }

  return nextCart;
}

/**
 * Updates quantity for an item in the JavaScript cart array, splicing it out when quantity hits zero.
 */
export function stepCartItemQuantity(
  currentCart: CartEntry[],
  key: string,
  delta: number
): CartEntry[] {
  const nextCart = currentCart.map((entry) => ({ ...entry }));
  const index = nextCart.findIndex((entry) => entry.key === key);

  if (index === -1) {
    return nextCart;
  }

  const nextQty = nextCart[index].quantity + delta;
  if (nextQty <= 0) {
    nextCart.splice(index, 1);
  } else {
    nextCart[index].quantity = nextQty;
  }

  return nextCart;
}

/**
 * Removes an entry from the JavaScript cart array.
 */
export function removeItemFromCartArray(
  currentCart: CartEntry[],
  key: string
): CartEntry[] {
  return currentCart.filter((entry) => entry.key !== key);
}

/**
 * Computes real-time cart count, subtotal, spin wheel discount deduction, shipping,
 * and final Pay Now amount using Array.prototype.reduce.
 */
export function calculateCartSummary(
  cart: CartEntry[],
  freeShippingThreshold: number,
  standardShippingFee: number,
  discountPercent: number
): CartSummary {
  const totalItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = cart.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shipping =
    totalItems === 0 || subtotal >= freeShippingThreshold
      ? 0
      : standardShippingFee;
  const finalPayable = discountedSubtotal + shipping;

  return {
    totalItems,
    subtotal,
    discountPercent,
    discountAmount,
    discountedSubtotal,
    shipping,
    finalPayable,
  };
}

/**
 * Performs direct DOM synchronization for real-time cart counters and document title.
 */
export function syncRealTimeCartDOM(summary: CartSummary): void {
  if (typeof document === 'undefined') return;

  const countNode = document.getElementById('dom-cart-count');
  const totalNode = document.getElementById('dom-cart-total');
  const displayAmount =
    summary.discountPercent > 0 ? summary.discountedSubtotal : summary.subtotal;

  if (countNode) {
    countNode.textContent = String(summary.totalItems);
  }
  if (totalNode) {
    totalNode.textContent = formatINR(displayAmount);
  }

  document.title =
    summary.totalItems > 0
      ? `StyleRack (${summary.totalItems} · ${formatINR(displayAmount)})`
      : 'StyleRack — Women, Men, Kids & Traditional Fashion';
}
