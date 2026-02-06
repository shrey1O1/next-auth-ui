import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useCart = create(
    persist(
        (set, get) => ({
            items: [],

            addItem: (product) => {
                const items = get().items;
                const existingItem = items.find((item) => item.product._id === product._id);

                if (existingItem) {
                    set({
                        items: items.map((item) =>
                            item.product._id === product._id
                                ? { ...item, quantity: item.quantity + 1 }
                                : item
                        ),
                    });
                } else {
                    set({ items: [...items, { product, quantity: 1, vendorId: product.vendor }] });
                }
            },

            removeItem: (productId) => {
                set({ items: get().items.filter((item) => item.product._id !== productId) });
            },

            updateQuantity: (productId, quantity) => {
                if (quantity < 1) return;
                set({
                    items: get().items.map((item) =>
                        item.product._id === productId ? { ...item, quantity } : item
                    ),
                });
            },

            clearCart: () => set({ items: [] }),

            getTotal: () => {
                return get().items.reduce((total, item) => total + item.product.price * item.quantity, 0);
            }
        }),
        {
            name: 'marketplace-cart',
            storage: createJSONStorage(() => localStorage), // Client-side only
            skipHydration: true, // Handle hydration manually if needed to avoid mismatches
        }
    )
);

export default useCart;
