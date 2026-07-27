import { TestBed } from '@angular/core/testing';
import { CartStore } from './cart.store';
import { Product } from '../../core/services/product.service';

// Two fake products, reused across tests - keeps each test focused on
// behavior rather than re-declaring test data every time.
const PRODUCT_A: Product = {
  id: 1,
  title: 'Test Product A',
  price: 10,
  description: '',
  category: 'test',
  image: '',
  rating: { rate: 4, count: 10 },
};

const PRODUCT_B: Product = {
  id: 2,
  title: 'Test Product B',
  price: 25,
  description: '',
  category: 'test',
  image: '',
  rating: { rate: 3, count: 5 },
};

describe('CartStore', () => {
  let store: InstanceType<typeof CartStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(CartStore);
  });

  it('starts with an empty cart', () => {
    expect(store.items().length).toBe(0);
    expect(store.totalItems()).toBe(0);
    expect(store.totalPrice()).toBe(0);
  });

  it('adds a new product with quantity 1', () => {
    store.addItem(PRODUCT_A);

    expect(store.items().length).toBe(1);
    expect(store.items()[0].quantity).toBe(1);
    expect(store.totalItems()).toBe(1);
  });

  it('increments quantity instead of adding a duplicate entry when the same product is added again', () => {
    store.addItem(PRODUCT_A);
    store.addItem(PRODUCT_A);
    store.addItem(PRODUCT_A);

    // Should still be ONE entry in the array, with quantity 3 -
    // not three separate entries.
    expect(store.items().length).toBe(1);
    expect(store.items()[0].quantity).toBe(3);
    expect(store.totalItems()).toBe(3);
  });

  it('tracks multiple different products independently', () => {
    store.addItem(PRODUCT_A);
    store.addItem(PRODUCT_B);
    store.addItem(PRODUCT_A);

    expect(store.items().length).toBe(2);

    const itemA = store.items().find((i) => i.product.id === PRODUCT_A.id);
    const itemB = store.items().find((i) => i.product.id === PRODUCT_B.id);

    expect(itemA?.quantity).toBe(2);
    expect(itemB?.quantity).toBe(1);
  });

  it('calculates totalPrice correctly across multiple products and quantities', () => {
    store.addItem(PRODUCT_A); // price 10, qty 1 -> 10
    store.addItem(PRODUCT_B); // price 25, qty 1 -> 25
    store.addItem(PRODUCT_A); // qty becomes 2 -> 20

    // Expected total: (10 * 2) + (25 * 1) = 45
    expect(store.totalPrice()).toBe(45);
  });

  it('removes an item entirely', () => {
    store.addItem(PRODUCT_A);
    store.addItem(PRODUCT_B);

    store.removeItem(PRODUCT_A.id);

    expect(store.items().length).toBe(1);
    expect(store.items()[0].product.id).toBe(PRODUCT_B.id);
  });

  it('updates quantity directly via updateQuantity', () => {
    store.addItem(PRODUCT_A);

    store.updateQuantity(PRODUCT_A.id, 5);

    expect(store.items()[0].quantity).toBe(5);
    expect(store.totalItems()).toBe(5);
  });

  it('removes the item if updateQuantity is called with 0 or less', () => {
    store.addItem(PRODUCT_A);

    store.updateQuantity(PRODUCT_A.id, 0);

    expect(store.items().length).toBe(0);
  });

  it('clears the entire cart', () => {
    store.addItem(PRODUCT_A);
    store.addItem(PRODUCT_B);

    store.clearCart();

    expect(store.items().length).toBe(0);
    expect(store.totalItems()).toBe(0);
    expect(store.totalPrice()).toBe(0);
  });
});
