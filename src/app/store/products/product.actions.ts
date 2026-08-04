import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Product } from '../../core/services/product.service';

export const ProductActions = createActionGroup({
  source: 'Products',
  events: {
    'Load Products': emptyProps(),
    'Load Products Success': props<{ products: Product[] }>(),
    'Load Products Failure': props<{ error: string }>(),

    'Load Categories': emptyProps(),
    'Load Categories Success': props<{ categories: string[] }>(),
    'Load Categories Failure': props<{ error: string }>(),
  },
});
