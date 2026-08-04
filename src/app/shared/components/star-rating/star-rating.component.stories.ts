import type { Meta, StoryObj } from '@storybook/angular';
import { StarRatingComponent } from './star-rating.component';

/**
 * StarRatingComponent is the app's one shared, reusable UI component - used
 * on both the catalog cards and the product detail page so the star
 * rendering logic (full / half / empty stars) lives in exactly one place
 * instead of being duplicated across features.
 */
const meta: Meta<StarRatingComponent> = {
  title: 'Shared/StarRating',
  component: StarRatingComponent,
  tags: ['autodocs'],
  argTypes: {
    rating: {
      control: { type: 'range', min: 0, max: 5, step: 0.5 },
      description: 'Rating value from 0 to 5, in 0.5 increments (renders half-stars).',
    },
    count: {
      control: { type: 'number', min: 0 },
      description: 'Number of reviews shown next to the stars.',
    },
  },
};

export default meta;
type Story = StoryObj<StarRatingComponent>;

export const FullRating: Story = {
  args: { rating: 5, count: 120 },
};

export const HalfStar: Story = {
  args: { rating: 4.5, count: 340 },
};

export const LowRating: Story = {
  args: { rating: 1.5, count: 8 },
};

export const NoReviewsYet: Story = {
  args: { rating: 0, count: 0 },
};
