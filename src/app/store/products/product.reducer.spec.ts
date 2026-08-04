import { Product } from '../../core/services/product.service';
import { ProductActions } from './product.actions';
import { initialProductState, productReducer } from './product.reducer';

const mockProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  title: 'Test Product',
  price: 9.99,
  description: 'A product used only in tests.',
  category: 'test-category',
  image: '',
  rating: { rate: 4.5, count: 10 },
  ...overrides,
});

describe('productReducer', () => {
  it('returns the initial state for an unknown action', () => {
    const state = productReducer(undefined, { type: 'noop' });
    expect(state).toEqual(initialProductState);
  });

  it('sets loading to true and clears any previous error on loadProducts', () => {
    const stateWithError = { ...initialProductState, error: 'previous error' };

    const state = productReducer(stateWithError, ProductActions.loadProducts());

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('stores all products and clears loading on loadProductsSuccess', () => {
    const products = [mockProduct({ id: 1 }), mockProduct({ id: 2 })];
    const loadingState = { ...initialProductState, loading: true };

    const state = productReducer(
      loadingState,
      ProductActions.loadProductsSuccess({ products }),
    );

    expect(state.loading).toBe(false);
    expect(state.ids).toEqual([1, 2]);
    expect(state.entities[1]).toEqual(products[0]);
    expect(state.entities[2]).toEqual(products[1]);
  });

  it('replaces the entire product collection on a second loadProductsSuccess (setAll, not additive)', () => {
    const firstBatch = [mockProduct({ id: 1 })];
    const secondBatch = [mockProduct({ id: 2 }), mockProduct({ id: 3 })];

    let state = productReducer(
      initialProductState,
      ProductActions.loadProductsSuccess({ products: firstBatch }),
    );
    state = productReducer(
      state,
      ProductActions.loadProductsSuccess({ products: secondBatch }),
    );

    expect(state.ids).toEqual([2, 3]);
  });

  it('sets the error and clears loading on loadProductsFailure', () => {
    const loadingState = { ...initialProductState, loading: true };

    const state = productReducer(
      loadingState,
      ProductActions.loadProductsFailure({ error: 'network error' }),
    );

    expect(state.loading).toBe(false);
    expect(state.error).toBe('network error');
  });

  it('stores categories on loadCategoriesSuccess', () => {
    const state = productReducer(
      initialProductState,
      ProductActions.loadCategoriesSuccess({ categories: ['a', 'b'] }),
    );

    expect(state.categories).toEqual(['a', 'b']);
  });

  it('leaves state unchanged on loadCategoriesFailure (deliberately silent, mirrors original component behaviour)', () => {
    const state = productReducer(
      initialProductState,
      ProductActions.loadCategoriesFailure({ error: 'ignored' }),
    );

    expect(state).toEqual(initialProductState);
  });
});
