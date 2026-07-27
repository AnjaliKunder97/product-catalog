import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { computed } from '@angular/core';
import { Product } from '../../core/services/product.service';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

export const CartStore = signalStore(
  { providedIn: 'root' },
  withState<CartState>({ items: [] }),
  withComputed(({ items }) => ({
    totalItems: computed(() => items().reduce((sum, i) => sum + i.quantity, 0)),
    totalPrice: computed(() =>
      items().reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    ),
  })),
  withMethods((store) => ({
    addItem(product: Product) {
      const existing = store.items().find((i) => i.product.id === product.id);

      if (existing) {
        // Product already in cart - increment its quantity rather than
        // adding a duplicate entry.
        patchState(store, {
          items: store.items().map((i) =>
            i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
          ),
        });
      } else {
        patchState(store, { items: [...store.items(), { product, quantity: 1 }] });
      }
    },

    removeItem(productId: number) {
      patchState(store, {
        items: store.items().filter((i) => i.product.id !== productId),
      });
    },

    updateQuantity(productId: number, quantity: number) {
      if (quantity <= 0) {
        this.removeItem(productId);
        return;
      }
      patchState(store, {
        items: store.items().map((i) =>
          i.product.id === productId ? { ...i, quantity } : i,
        ),
      });
    },

    clearCart() {
      patchState(store, { items: [] });
    },
  })),
);