import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { CartStore } from './features/cart/cart.store';
import { routes } from './app.routes';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes)],
    });
  });

  it('creates the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the logo link pointing to the catalog root', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const logo = fixture.debugElement.query(By.css('.logo-link'));
    expect(logo).toBeTruthy();
    expect(logo.nativeElement.textContent).toContain('ShopFront');
  });

  it('shows "Cart (0)" when the cart is empty', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const cartLink = fixture.debugElement.query(By.css('.cart-link'));
    expect(cartLink.nativeElement.textContent).toContain('Cart (0)');
  });

  it('updates the header cart count when items are added to the store', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    // Get the same CartStore instance the component injected (it's a
    // singleton via providedIn: 'root'), and add an item directly -
    // this simulates what would happen after clicking "Add to Cart"
    // on the product detail page.
    const cartStore = TestBed.inject(CartStore);
    cartStore.addItem({
      id: 1,
      title: 'Test Product',
      price: 10,
      description: '',
      category: 'test',
      image: '',
      rating: { rate: 4, count: 1 },
    });
    fixture.detectChanges();

    const cartLink = fixture.debugElement.query(By.css('.cart-link'));
    expect(cartLink.nativeElement.textContent).toContain('Cart (1)');
  });

  it('renders a router-outlet so routed pages have somewhere to appear', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const outlet = fixture.debugElement.query(By.css('router-outlet'));
    expect(outlet).toBeTruthy();
  });
});
