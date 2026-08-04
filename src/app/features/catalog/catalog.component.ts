import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';
import { ProductActions } from '../../store/products/product.actions';
import {
  selectAllProducts,
  selectCategories,
  selectProductsLoading,
  selectProductsError,
} from '../../store/products/product.selectors';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'rating-desc';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, StarRatingComponent],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss',
})
export class CatalogComponent implements OnInit, OnDestroy {
  private store = inject(Store);

  // --- Raw data now lives in the NgRx Store (products feature slice), not
  // locally on the component. Converted to Signals via toSignal() so the
  // rest of the component - and the template - can stay Signal-based,
  // exactly as it was before. This is a deliberate architecture choice:
  // shared/entity data goes through the Store (Actions -> Effects ->
  // Reducer), while ephemeral, component-local UI state (search, filter,
  // sort below) stays as plain Signals. Same reasoning NgRx recommends for
  // when to reach for the Store vs. local state. ---
  private allProducts = toSignal(this.store.select(selectAllProducts), { initialValue: [] });
  categories = toSignal(this.store.select(selectCategories), { initialValue: [] });
  loading = toSignal(this.store.select(selectProductsLoading), { initialValue: true });
  error = toSignal(this.store.select(selectProductsError), { initialValue: null });

  // --- UI state driven by user input (stays local - no reason for this to
  // live in the global Store, nothing else needs it) ---
  searchTerm = signal('');
  selectedCategory = signal<string>('all');
  sortOption = signal<SortOption>('default');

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

    // 2. Filter by search term - case-insensitive, matches title AND
    // description, and splits multi-word queries so word order doesn't
    // matter. "cotton shirt" now matches "Classic Cotton T-Shirt" even
    // though that exact phrase never appears - previously this only did a
    // single-field, single-phrase substring match, which missed both
    // legitimate cases.
    const term = this.searchTerm().trim().toLowerCase();
    if (term) {
      const words = term.split(/\s+/).filter(Boolean);
      result = result.filter((p) => {
        const haystack = `${p.title} ${p.description}`.toLowerCase();
        return words.every((word) => haystack.includes(word));
      });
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
    this.store.dispatch(ProductActions.loadProducts());
  }

  private loadCategories(): void {
    this.store.dispatch(ProductActions.loadCategories());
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