import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap, of } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { ProductActions } from './product.actions';

@Injectable()
export class ProductEffects {
  private actions$ = inject(Actions);
  private productService = inject(ProductService);

  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductActions.loadProducts),
      switchMap(() =>
        this.productService.getProducts().pipe(
          map((products) => ProductActions.loadProductsSuccess({ products })),
          catchError(() =>
            of(
              ProductActions.loadProductsFailure({
                error: 'Could not load products. Please try again.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductActions.loadCategories),
      switchMap(() =>
        this.productService.getCategories().pipe(
          map((categories) => ProductActions.loadCategoriesSuccess({ categories })),
          catchError(() => of(ProductActions.loadCategoriesFailure({ error: 'Could not load categories.' }))),
        ),
      ),
    ),
  );
}
