import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { CatalogComponent } from './catalog.component';
import { initialProductState } from '../../store/products/product.reducer';

describe('CatalogComponent - debounced search', () => {
  let component: CatalogComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CatalogComponent],
      providers: [
        // The component now reads product/category/loading/error state from
        // the Store rather than calling ProductService directly, so these
        // tests - which only exercise the local search-debounce behaviour -
        // provide a MockStore with a fixed initial state instead of standing
        // up the real Store + Effects + HttpClient chain.
        provideMockStore({
          initialState: { products: initialProductState },
        }),
      ],
    });
    const fixture = TestBed.createComponent(CatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('does NOT update searchTerm immediately when input fires', () => {
    const fakeEvent = { target: { value: 'shirt' } } as unknown as Event;

    component.onSearchInput(fakeEvent);

    // No time has passed yet - the debounce should not have let this
    // value through to searchTerm at all.
    expect(component.searchTerm()).toBe('');
  });

  it('updates searchTerm only after 300ms of silence', fakeAsync(() => {
    const fakeEvent = { target: { value: 'shirt' } } as unknown as Event;

    component.onSearchInput(fakeEvent);

    tick(299); // one millisecond short of the debounce window
    expect(component.searchTerm()).toBe('');

    tick(1); // now exactly 300ms have passed
    expect(component.searchTerm()).toBe('shirt');
  }));

  it('only lets the LAST value through when multiple keystrokes happen within the debounce window', fakeAsync(() => {
    // Simulates typing "s", "sh", "shi" quickly - each keystroke resets
    // the debounce timer, so only the final value should ever reach
    // searchTerm, not each intermediate one.
    component.onSearchInput({ target: { value: 's' } } as unknown as Event);
    tick(100);
    component.onSearchInput({ target: { value: 'sh' } } as unknown as Event);
    tick(100);
    component.onSearchInput({ target: { value: 'shi' } } as unknown as Event);

    tick(300); // let the final debounce window elapse

    expect(component.searchTerm()).toBe('shi');
  }));

  it('does not re-emit if the debounced value is identical to the last one (distinctUntilChanged)', fakeAsync(() => {
    component.onSearchInput({ target: { value: 'shirt' } } as unknown as Event);
    tick(300);
    expect(component.searchTerm()).toBe('shirt');

    // Typing the exact same value again after the first one already
    // went through - distinctUntilChanged means this technically still
    // sets the signal, but to the same value, so this test mainly
    // documents that behavior rather than asserting something new.
    component.onSearchInput({ target: { value: 'shirt' } } as unknown as Event);
    tick(300);
    expect(component.searchTerm()).toBe('shirt');
  }));
});

describe('CatalogComponent - search matching', () => {
  let component: CatalogComponent;

  const mockProducts = [
    {
      id: 1,
      title: 'Classic Cotton T-Shirt',
      price: 19.99,
      description: 'A comfortable, everyday shirt for casual wear.',
      category: 'clothing',
      image: '',
      rating: { rate: 4.2, count: 120 },
    },
    {
      id: 2,
      title: 'Wireless Headphones',
      price: 89.99,
      description: 'Noise-cancelling with a soft cotton ear-cushion lining.',
      category: 'electronics',
      image: '',
      rating: { rate: 4.7, count: 340 },
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CatalogComponent],
      providers: [
        // Unlike the debounce tests above, this describe block populates
        // real products - so the template's @for loop actually renders
        // <a routerLink> product cards. RouterLink needs a routing context
        // to resolve ActivatedRoute against, even though nothing here
        // actually navigates. `provideRouter([])` supplies that context
        // with an empty route table, which is all rendering needs.
        provideRouter([]),
        provideMockStore({
          initialState: {
            products: {
              ...initialProductState,
              ids: mockProducts.map((p) => p.id),
              entities: Object.fromEntries(mockProducts.map((p) => [p.id, p])),
            },
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(CatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('matches a search term found only in the description, not just the title', () => {
    component.searchTerm.set('noise-cancelling');
    expect(component.filteredProducts().map((p) => p.id)).toEqual([2]);
  });

  it('matches a multi-word query regardless of word order across title and description', () => {
    // "shirt cotton" never appears as an exact phrase anywhere - the words
    // are reversed relative to the title ("Cotton...Shirt") - but both
    // words individually appear, so this should still match product 1.
    component.searchTerm.set('shirt cotton');
    expect(component.filteredProducts().map((p) => p.id)).toEqual([1]);
  });

  it('requires ALL words in a multi-word query to match (AND, not OR)', () => {
    // Both products mention "cotton" somewhere, but only product 1
    // mentions "casual" - so only product 1 should satisfy both words.
    component.searchTerm.set('cotton casual');
    expect(component.filteredProducts().map((p) => p.id)).toEqual([1]);
  });

  it('returns no results when a required word is missing from every product', () => {
    component.searchTerm.set('cotton nonexistentword');
    expect(component.filteredProducts()).toEqual([]);
  });
});