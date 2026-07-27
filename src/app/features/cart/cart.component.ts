import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartStore } from './cart.store';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss',
})
export class CartComponent {
  protected cartStore = inject(CartStore);

  onQuantityChange(productId: number, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.cartStore.updateQuantity(productId, value);
  }

  onRemove(productId: number): void {
    this.cartStore.removeItem(productId);
  }
}