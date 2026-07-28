import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CartStore } from '../cart/cart.store';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss',
})
export class CheckoutComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  protected cartStore = inject(CartStore);

  orderPlaced = signal(false);

  checkoutForm = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    address: ['', Validators.required],
    city: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.pattern(/^\d{4,6}$/)]],
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
    expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
  });

  // Convenience getter so the template can check individual field state
  // without repeating checkoutForm.controls.fieldName everywhere.
  get f() {
    return this.checkoutForm.controls;
  }

  onSubmit(): void {
    if (this.checkoutForm.invalid) {
      // Marking all fields as touched forces validation messages to show
      // immediately for every invalid field, not just the ones the user
      // has already interacted with - important because otherwise a user
      // who never touched a required field gets no feedback on submit.
      this.checkoutForm.markAllAsTouched();
      return;
    }

    // No real payment processing here - this is a demo checkout flow.
    // In a real app, this is where you'd call a payment API.
    this.orderPlaced.set(true);
    this.cartStore.clearCart();

    setTimeout(() => {
      this.router.navigate(['/']);
    }, 3000);
  }
}
