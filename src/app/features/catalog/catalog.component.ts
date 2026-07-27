import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { ProductService, Product } from '../../core/services/product.service';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'rating-desc';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, StarRatingComponent],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss',
})
export class CatalogComponent implements OnInit, OnDestroy {
  private productService = inject(ProductService);

  // --- Raw data from the API, fetched once ---
  private allProducts = signal<Product[]>([]);
  categories = signal<string[]>([]);

  // --- UI state driven by user input ---
  searchTerm = signal('');
  selectedCategory = signal<string>('all');
  sortOption = signal<SortOption>('default');

  // --- Loading / error state ---
  loading = signal(true);
  error = signal<string | null>(null);

  // --- The debounce pipeline for search ---
  private searchInput$ = new Subject<string>();
  private searchSubscription?: Subscription;

  // --- The derived, filtered + sorted list the template actually renders ---
  filteredProducts = computed(() => {
    let result = this.allProducts();

    // 1. Filter by category
    const category = this.selectedCategory();
    if (category !== 'all') {
      result = result.filter((p) => p.category === category);
    }

    // 2. Filter by search term (case-insensitive, matches title)
    const term = this.searchTerm().trim().toLowerCase();
    if (term) {
      result = result.filter((p) => p.title.toLowerCase().includes(term));
    }

    // 3. Sort
    switch (this.sortOption()) {
      case 'price-asc':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        result = [...result].sort((a, b) => b.rating.rate - a.rating.rate);
        break;
      // 'default': leave in the order the API returned them
    }

    return result;
  });

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    this.setupSearchDebounce();
  }

  ngOnDestroy(): void {
    // Always clean up manual subscriptions - this one doesn't complete on
    // its own (Subject stays open for the component's lifetime), so without
    // this it would leak once the component is destroyed.
    this.searchSubscription?.unsubscribe();
  }

  private loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.allProducts.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load products. Please try again.');
        this.loading.set(false);
      },
    });
  }

  private loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      // Deliberately no error handling shown here: if categories fail to
      // load, the filter dropdown just won't populate - not critical
      // enough to show a full error state for.
    });
  }

  private setupSearchDebounce(): void {
    this.searchSubscription = this.searchInput$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(), // skip re-filtering if the debounced value is unchanged
      )
      .subscribe((term) => this.searchTerm.set(term));
  }

  // Called directly from the template's (input) event on every keystroke -
  // pushes into the Subject, which the debounce pipeline above then delays.
  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchInput$.next(value);
  }

  onCategoryChange(event: Event): void {
    this.selectedCategory.set((event.target as HTMLSelectElement).value);
  }

  onSortChange(event: Event): void {
    this.sortOption.set((event.target as HTMLSelectElement).value as SortOption);
  }

  retryLoad(): void {
    this.loadProducts();
  }
}
