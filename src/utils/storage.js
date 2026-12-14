export const STORAGE_KEYS = {
  CART: "eleve_cart",
  WISHLIST: "eleve_wishlist",
  ORDERS: "eleve_orders",
  USER: "eleve_user",
  RECENTLY_VIEWED: "eleve_recently_viewed",
};

export function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors (demo app)
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
