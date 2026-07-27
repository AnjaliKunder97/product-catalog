import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink  } from '@angular/router';
import { CartStore } from './features/cart/cart.store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected cartStore = inject(CartStore);
}