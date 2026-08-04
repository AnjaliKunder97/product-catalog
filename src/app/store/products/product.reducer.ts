import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Product } from '../../core/services/product.service';
import { ProductActions } from './product.actions';

export interface ProductState extends EntityState<Product> {
  categories: string[];
  loading: boolean;
  error: string | null;
}

export const productAdapter: EntityAdapter<Product> = createEntityAdapter<Product>({
  selectId: (product) => product.id,
});

export const initialProductState: ProductState = productAdapter.getInitialState({
  categories: [],
  loading: false,
  error: null,
});

export const productReducer = createReducer(
  initialProductState,

  on(ProductActions.loadProducts, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(ProductActions.loadProductsSuccess, (state, { products }) =>
    productAdapter.setAll(products, { ...state, loading: false }),
  ),

  on(ProductActions.loadProductsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(ProductActions.loadCategoriesSuccess, (state, { categories }) => ({
    ...state,
    categories,
  })),

  // Deliberately no error handling shown for categories, mirroring the
  // original component behaviour: if categories fail to load, the filter
  // dropdown just won't populate - not critical enough for a full error state.
  on(ProductActions.loadCategoriesFailure, (state) => state),
);
