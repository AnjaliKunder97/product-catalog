import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProductState, productAdapter } from './product.reducer';

export const selectProductState = createFeatureSelector<ProductState>('products');

const { selectAll } = productAdapter.getSelectors();

export const selectAllProducts = createSelector(selectProductState, selectAll);

export const selectCategories = createSelector(
  selectProductState,
  (state) => state.categories,
);

export const selectProductsLoading = createSelector(
  selectProductState,
  (state) => state.loading,
);

export const selectProductsError = createSelector(
  selectProductState,
  (state) => state.error,
);
