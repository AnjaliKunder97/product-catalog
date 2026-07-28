import { TestBed } from '@angular/core/testing';
import { CheckoutComponent } from './checkout.component';
import { provideRouter } from '@angular/router';
import { CartStore } from '../cart/cart.store';

describe('CheckoutComponent - form validation', () => {
  let component: CheckoutComponent;
  let cartStore: InstanceType<typeof CartStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CheckoutComponent],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(CheckoutComponent);
    component = fixture.componentInstance;
    cartStore = TestBed.inject(CartStore);
  });

  it('starts with an invalid form (all fields empty)', () => {
    expect(component.checkoutForm.invalid).toBe(true);
  });

  it('marks email as invalid for a malformed address', () => {
    component.checkoutForm.patchValue({ email: 'not-an-email' });
    expect(component.f.email.errors?.['email']).toBeTruthy();
  });

  it('marks email as valid for a properly formatted address', () => {
    component.checkoutForm.patchValue({ email: 'test@example.com' });
    expect(component.f.email.errors).toBeNull();
  });

  it('rejects a card number that is not exactly 16 digits', () => {
    component.checkoutForm.patchValue({ cardNumber: '123456789' });
    expect(component.f.cardNumber.errors?.['pattern']).toBeTruthy();
  });

  it('accepts a valid 16-digit card number', () => {
    component.checkoutForm.patchValue({ cardNumber: '1234567812345678' });
    expect(component.f.cardNumber.errors).toBeNull();
  });

  it('rejects an expiry date not in MM/YY format', () => {
    component.checkoutForm.patchValue({ expiryDate: '13/45' }); // month 13 is invalid
    expect(component.f.expiryDate.errors?.['pattern']).toBeTruthy();
  });

  it('accepts a valid MM/YY expiry date', () => {
    component.checkoutForm.patchValue({ expiryDate: '09/28' });
    expect(component.f.expiryDate.errors).toBeNull();
  });

  it('becomes valid once every field has a correct value', () => {
    component.checkoutForm.setValue({
      fullName: 'Anjali Kunder',
      email: 'anjali@example.com',
      address: '123 Main St',
      city: 'Leipzig',
      postalCode: '04229',
      cardNumber: '1234567812345678',
      expiryDate: '09/28',
      cvv: '123',
    });

    expect(component.checkoutForm.valid).toBe(true);
  });

  it('does not submit (does not clear the cart) when the form is invalid', () => {
    const clearCartSpy = spyOn(cartStore, 'clearCart');

    component.onSubmit();

    expect(clearCartSpy).not.toHaveBeenCalled();
    expect(component.orderPlaced()).toBe(false);
  });
});
