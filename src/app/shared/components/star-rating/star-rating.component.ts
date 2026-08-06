import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Renders a 5-star rating visually (filled/empty stars) plus the
 * numeric rating and review count as text.
 *
 * Kept as its own small component rather than inline markup in every
 * place a rating is shown (catalog card, product detail) - one place
 * to fix/improve the star rendering logic instead of duplicating it.
 */
@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="star-rating" role="img" [attr.aria-label]="ariaLabel()">
      @for (star of stars(); track $index) {
         <span class="star" aria-hidden="true" [class.filled]="star === 'full'" [class.half]="star === 'half'">
          ★
        </span>
      }
      <span class="rating-text" aria-hidden="true">{{ rating() }} ({{ count() }})</span>
    </div>
  `,
  styleUrl: './star-rating.component.scss',
})
export class StarRatingComponent {
  rating = input.required<number>();
  count = input(0);

  protected stars = computed(() => {
    const value = this.rating();
    const result: ('full' | 'half' | 'empty')[] = [];

    for (let i = 1; i <= 5; i++) {
      if (value >= i) {
        result.push('full');
      } else if (value >= i - 0.5) {
        result.push('half');
      } else {
        result.push('empty');
      }
    }

    return result;
  });

  protected ariaLabel = computed(() => `Rated ${this.rating()} out of 5 stars, ${this.count()} reviews`);
}
