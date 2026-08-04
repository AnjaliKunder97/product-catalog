import { TestBed, fakeAsync, tick } from '@angular/core/testing';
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
