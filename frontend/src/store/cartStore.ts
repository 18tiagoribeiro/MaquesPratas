import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types/product";

export type CartItem = {
    product: Product;
    quantity: number;
};

type CartState = {
    items: CartItem[];
    addProduct: (product: Product) => void;
    removeProduct: (productId: number) => void;
    updateQuantity: (productId: number, quantity: number) => void;
    clearCart: () => void;
};

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            items: [],

            addProduct: (product) =>
                set((state) => {
                    const existingItem = state.items.find(
                        (item) => item.product.id === product.id
                    );

                    if (!existingItem) {
                        return {
                            items: [...state.items, { product, quantity: 1 }],
                        };
                    }

                    return {
                        items: state.items.map((item) =>
                            item.product.id === product.id
                                ? {
                                      product,
                                      quantity: item.quantity + 1,
                                  }
                                : item
                        ),
                    };
                }),

            removeProduct: (productId) =>
                set((state) => ({
                    items: state.items.filter(
                        (item) => item.product.id !== productId
                    ),
                })),

            updateQuantity: (productId, quantity) =>
                set((state) => ({
                    items:
                        quantity <= 0
                            ? state.items.filter(
                                  (item) => item.product.id !== productId
                              )
                            : state.items.map((item) =>
                                  item.product.id === productId
                                      ? {
                                            ...item,
                                            quantity: Math.floor(quantity),
                                        }
                                      : item
                              ),
                })),

            clearCart: () => set({ items: [] }),
        }),
        {
            name: "marques-pratas-cart",
        }
    )
);
