"use client";
import { create } from "zustand";
import type { Product } from "@/data/products";
import type { Bundle } from "@/data/bundles";
import type { Review } from "@/data/reviews";
import { storeConfig } from "@/config/store";
import { DEFAULT_SALE_WIDGET } from "@/config/sale";
import { API_URL, ApiError } from "@/lib/api/client";
import { catalogApi, type StoreSettings } from "@/lib/api/catalog";

type StoreData = {
  products: Product[]; bundles: Bundle[]; reviews: Review[]; settings: StoreSettings;
  loading: boolean; ready: boolean; notice: string; reviewsLive: boolean;
  load: () => Promise<void>;
};
export const useStoreData = create<StoreData>((set, get) => ({
  products: [], bundles: [], reviews: [], settings: { ...storeConfig, saleWidget: DEFAULT_SALE_WIDGET },
  loading: false, ready: false, notice: "", reviewsLive: false,
  load: async () => {
    if (get().loading || get().ready) return;
    if (!API_URL) { set({ ready: true }); return; }
    set({ loading: true, notice: "" });
    const [catalog, settings] = await Promise.allSettled([catalogApi.listProducts(), catalogApi.settings()]);
    const products = catalog.status === "fulfilled" ? catalog.value : get().products;
    const resolvedSettings = settings.status === "fulfilled" ? settings.value : get().settings;
    if (catalog.status === "fulfilled" && products.length > 0) {
      set({ products, settings: resolvedSettings, ready: true });
    }
    const [bundles, reviews] = await Promise.allSettled([catalogApi.listBundles(products), catalog.status === "fulfilled" ? catalogApi.reviews(products) : Promise.reject(new Error("Catalog unavailable"))]);
    for (const [source, result] of Object.entries({ products: catalog, settings, bundles, reviews })) {
      if (result.status === "rejected") {
        const error = result.reason;
        console.warn("[LEVA store] Live " + source + " request failed", error instanceof ApiError ? { code: error.code, status: error.status } : { code: "unexpected" });
      }
    }
    // Reviews have their own fallback and do not affect product availability.
    const fallback = [catalog, settings, bundles].some(result => result.status === "rejected");
    set({ products, settings: resolvedSettings,
      bundles: bundles.status === "fulfilled" ? bundles.value : get().bundles,
      reviews: reviews.status === "fulfilled" ? reviews.value : get().reviews,
      reviewsLive: reviews.status === "fulfilled", loading: false, ready: true,
      notice: fallback ? "Some live store details are unavailable. Please retry shortly." : "" });
  },
}));
