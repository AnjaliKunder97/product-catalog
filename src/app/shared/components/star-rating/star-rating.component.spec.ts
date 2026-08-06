import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StarRatingComponent } from './star-rating.component';

describe('StarRatingComponent - accessibility', () => {
  let fixture: ComponentFixture<StarRatingComponent>;

  function setInputs(rating: number, count: number) {
    fixture.componentRef.setInput('rating', rating);
    fixture.componentRef.setInput('count', count);
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StarRatingComponent],
    });
    fixture = TestBed.createComponent(StarRatingComponent);
  });

  it('exposes a single, descriptive aria-label via role="img" instead of relying on raw star characters', () => {
    setInputs(4.5, 340);

    const host: HTMLElement = fixture.nativeElement.querySelector('.star-rating');
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('Rated 4.5 out of 5 stars, 340 reviews');
  });

  it('hides the decorative star characters from the accessibility tree', () => {
    setInputs(3, 10);

    const starEls: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.star');
    expect(starEls.length).toBe(5);
    starEls.forEach((star) => {
      expect(star.getAttribute('aria-hidden')).toBe('true');
    });
  });

  it('hides the duplicate numeric text from the accessibility tree, since the aria-label already conveys it', () => {
    setInputs(2, 5);

    const textEl: HTMLElement = fixture.nativeElement.querySelector('.rating-text');
    expect(textEl.getAttribute('aria-hidden')).toBe('true');
    // The text is still visually present for sighted users - only hidden
    // from assistive tech, not removed from the page.
    expect(textEl.textContent?.trim()).toBe('2 (5)');
  });

  it('updates the aria-label when the rating changes, so screen readers always announce the current value', () => {
    setInputs(1, 2);
    const host: HTMLElement = fixture.nativeElement.querySelector('.star-rating');
    expect(host.getAttribute('aria-label')).toBe('Rated 1 out of 5 stars, 2 reviews');

    setInputs(5, 999);
    expect(host.getAttribute('aria-label')).toBe('Rated 5 out of 5 stars, 999 reviews');
  });
});