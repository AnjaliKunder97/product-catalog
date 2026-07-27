import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService, Product } from '../../core/services/product.service';
import { CartStore } from '../cart/cart.store';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StarRatingComponent],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss',
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  protected cartStore = inject(CartStore);

  product = signal<Product | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  // Simple feedback so clicking "Add to Cart" gives visible confirmation
  justAdded = signal(false);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (!idParam) {
      this.error.set('No product ID provided.');
      this.loading.set(false);
      return;
    }

    this.productService.getProduct(Number(idParam)).subscribe({
      next: (product) => {
        this.product.set(product);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load this product.');
        this.loading.set(false);
      },
    });
  }

  onAddToCart(): void {
    const p = this.product();
    if (!p) {
      return;
    }
    this.cartStore.addItem(p);

    this.justAdded.set(true);
    setTimeout(() => this.justAdded.set(false), 1500);
  }
}