"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { getProductBySlug, type Product } from "@/lib/catalog";
import {
  formatMoney,
  isCurrencyCode,
  type CurrencyCode,
} from "@/lib/currency";
import {
  calculateShippingQuote,
  getCountryByCode,
  type ShippingMethodId,
  type ShippingQuoteResult,
} from "@/lib/shipping";

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface HydratedCartItem extends CartItem {
  product: Product;
  lineTotalUsd: number;
  lineWeightGrams: number;
}

interface PersistedStoreState {
  currency: CurrencyCode;
  countryCode: string;
  shippingMethod: ShippingMethodId;
  cart: CartItem[];
}

const DEFAULT_STATE: PersistedStoreState = {
  currency: "AUD",
  countryCode: "AU",
  shippingMethod: "standard",
  cart: [],
};

const STORAGE_KEY = "loom_and_clay_store_v1";

let cachedRaw: string | null = null;
let cachedSnapshot: PersistedStoreState = DEFAULT_STATE;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getSnapshot(): PersistedStoreState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = DEFAULT_STATE;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedStoreState>;
    cachedSnapshot = {
      currency:
        parsed.currency && isCurrencyCode(parsed.currency)
          ? parsed.currency
          : DEFAULT_STATE.currency,
      countryCode:
        typeof parsed.countryCode === "string" && parsed.countryCode
          ? parsed.countryCode
          : DEFAULT_STATE.countryCode,
      shippingMethod:
        parsed.shippingMethod === "express" || parsed.shippingMethod === "standard"
          ? parsed.shippingMethod
          : DEFAULT_STATE.shippingMethod,
      cart: Array.isArray(parsed.cart) ? parsed.cart : DEFAULT_STATE.cart,
    };
    return cachedSnapshot;
  } catch {
    return DEFAULT_STATE;
  }
}

function getServerSnapshot(): PersistedStoreState {
  return DEFAULT_STATE;
}

function updatePersistedState(
  updater: (prev: PersistedStoreState) => PersistedStoreState
) {
  const current = getSnapshot();
  const next = updater(current);
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedSnapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      // Ignore storage quota errors
    }
  }
  emitChange();
}

interface StoreContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  countryCode: string;
  setCountryCode: (code: string, syncCurrency?: boolean) => void;
  shippingMethod: ShippingMethodId;
  setShippingMethod: (method: ShippingMethodId) => void;
  cart: CartItem[];
  hydratedCart: HydratedCartItem[];
  cartCount: number;
  subtotalUsd: number;
  totalWeightGrams: number;
  hasFragileItems: boolean;
  shippingQuote: ShippingQuoteResult;
  totalUsd: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (productId: string, variant?: string, quantity?: number) => void;
  updateQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  formatPrice: (usdAmount: number) => string;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { currency, countryCode, shippingMethod, cart } = state;

  const setCurrency = useCallback((code: CurrencyCode) => {
    updatePersistedState((prev) => ({ ...prev, currency: code }));
  }, []);

  const setCountryCode = useCallback((code: string, syncCurrency = false) => {
    const country = getCountryByCode(code);
    updatePersistedState((prev) => ({
      ...prev,
      countryCode: country.code,
      currency:
        syncCurrency && isCurrencyCode(country.defaultCurrency)
          ? country.defaultCurrency
          : prev.currency,
    }));
  }, []);

  const setShippingMethod = useCallback((method: ShippingMethodId) => {
    updatePersistedState((prev) => ({ ...prev, shippingMethod: method }));
  }, []);

  const addToCart = useCallback(
    (productId: string, variant?: string, quantity = 1) => {
      const product = getProductBySlug(productId);
      if (!product) return;
      const chosenVariant = variant || product.variants[0];
      const safeQty = Math.max(1, Math.min(20, quantity));

      updatePersistedState((prev) => {
        const existingIndex = prev.cart.findIndex(
          (item) => item.productId === product.id && item.variant === chosenVariant
        );
        if (existingIndex >= 0) {
          const updatedCart = [...prev.cart];
          updatedCart[existingIndex] = {
            ...updatedCart[existingIndex],
            quantity: Math.min(20, updatedCart[existingIndex].quantity + safeQty),
          };
          return { ...prev, cart: updatedCart };
        }
        return {
          ...prev,
          cart: [
            ...prev.cart,
            { productId: product.id, variant: chosenVariant, quantity: safeQty },
          ],
        };
      });
      setIsCartOpen(true);
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, variant: string, quantity: number) => {
      updatePersistedState((prev) => {
        if (quantity <= 0) {
          return {
            ...prev,
            cart: prev.cart.filter(
              (i) => !(i.productId === productId && i.variant === variant)
            ),
          };
        }
        return {
          ...prev,
          cart: prev.cart.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.min(20, quantity) }
              : i
          ),
        };
      });
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variant: string) => {
    updatePersistedState((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (i) => !(i.productId === productId && i.variant === variant)
      ),
    }));
  }, []);

  const clearCart = useCallback(() => {
    updatePersistedState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const hydratedCart = useMemo<HydratedCartItem[]>(() => {
    return cart
      .map((item) => {
        const product = getProductBySlug(item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotalUsd: product.priceUsd * item.quantity,
          lineWeightGrams: product.weightGrams * item.quantity,
        };
      })
      .filter((item): item is HydratedCartItem => item !== null);
  }, [cart]);

  const cartCount = useMemo(
    () => hydratedCart.reduce((sum, item) => sum + item.quantity, 0),
    [hydratedCart]
  );

  const subtotalUsd = useMemo(
    () => hydratedCart.reduce((sum, item) => sum + item.lineTotalUsd, 0),
    [hydratedCart]
  );

  const totalWeightGrams = useMemo(
    () => hydratedCart.reduce((sum, item) => sum + item.lineWeightGrams, 0),
    [hydratedCart]
  );

  const hasFragileItems = useMemo(
    () => hydratedCart.some((item) => item.product.isFragile),
    [hydratedCart]
  );

  const shippingQuote = useMemo(
    () =>
      calculateShippingQuote({
        subtotalUsd,
        totalWeightGrams,
        hasFragileItems,
        countryCode,
        method: shippingMethod,
      }),
    [subtotalUsd, totalWeightGrams, hasFragileItems, countryCode, shippingMethod]
  );

  const totalUsd = subtotalUsd + shippingQuote.shippingUsd;

  const formatPrice = useCallback(
    (usdAmount: number) => formatMoney(usdAmount, currency),
    [currency]
  );

  const value: StoreContextValue = {
    currency,
    setCurrency,
    countryCode,
    setCountryCode,
    shippingMethod,
    setShippingMethod,
    cart,
    hydratedCart,
    cartCount,
    subtotalUsd,
    totalWeightGrams,
    hasFragileItems,
    shippingQuote,
    totalUsd,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    formatPrice,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
