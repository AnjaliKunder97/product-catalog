import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Actions } from '@ngrx/effects';
import { Subject, firstValueFrom } from 'rxjs';
import { take } from 'rxjs/operators';
import { Product, ProductService } from '../../core/services/product.service';
import { ProductActions } from './product.actions';
import { ProductEffects } from './product.effects';

const mockProduct: Product = {
  id: 1,
  title: 'Test Product',
  price: 9.99,
  description: 'A product used only in tests.',
  category: 'test-category',
  image: '',
  rating: { rate: 4.5, count: 10 },
};

describe('ProductEffects', () => {
  let effects: ProductEffects;
  let actions$: Subject<unknown>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        ProductEffects,
        ProductService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Actions, useValue: actions$ },
      ],
    });

    effects = TestBed.inject(ProductEffects);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('dispatches loadProductsSuccess when the API call succeeds', async () => {
    const resultPromise = firstValueFrom(effects.loadProducts$.pipe(take(1)));

    actions$.next(ProductActions.loadProducts());

    const req = httpMock.expectOne('https://fakestoreapi.com/products');
    req.flush([mockProduct]);

    const result = await resultPromise;
    expect(result).toEqual(ProductActions.loadProductsSuccess({ products: [mockProduct] }));
  });

  it('dispatches loadProductsFailure when the API call errors', async () => {
    const resultPromise = firstValueFrom(effects.loadProducts$.pipe(take(1)));

    actions$.next(ProductActions.loadProducts());

    const req = httpMock.expectOne('https://fakestoreapi.com/products');
    req.error(new ProgressEvent('network error'));

    const result = await resultPromise;
    expect(result).toEqual(
      ProductActions.loadProductsFailure({ error: 'Could not load products. Please try again.' }),
    );
  });

  it('dispatches loadCategoriesSuccess when the API call succeeds', async () => {
    const resultPromise = firstValueFrom(effects.loadCategories$.pipe(take(1)));

    actions$.next(ProductActions.loadCategories());

    const req = httpMock.expectOne('https://fakestoreapi.com/products/categories');
    req.flush(['category-a', 'category-b']);

    const result = await resultPromise;
    expect(result).toEqual(
      ProductActions.loadCategoriesSuccess({ categories: ['category-a', 'category-b'] }),
    );
  });
});
