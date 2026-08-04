import { test, expect, Page } from '@playwright/test';

const mockProducts = [
  {
    id: 1,
    title: 'Classic Cotton T-Shirt',
    price: 19.99,
    description: 'A comfortable, everyday cotton t-shirt.',
    category: 'clothing',
    image: 'https://example.com/tshirt.png',
    rating: { rate: 4.2, count: 120 },
  },
  {
    id: 2,
    title: 'Wireless Headphones',
    price: 89.99,
    description: 'Noise-cancelling wireless headphones.',
    category: 'electronics',
    image: 'https://example.com/headphones.png',
    rating: { rate: 4.7, count: 340 },
  },
];

/**
 * The app talks to the public fakestoreapi.com in normal use. For E2E tests
 * we intercept those requests and return fixed data instead - this keeps
 * the suite fast, deterministic, and independent of a third-party service's
 * uptime or rate limits, rather than flaking whenever that API is slow or
 * briefly unavailable.
 */
async function mockApi(page: Page): Promise<void> {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({ json: mockProducts }),
  );
  await page.route('https://fakestoreapi.com/products/categories', (route) =>
    route.fulfill({ json: ['clothing', 'electronics'] }),
  );
  await page.route('https://fakestoreapi.com/products/1', (route) =>
    route.fulfill({ json: mockProducts[0] }),
  );
}

test.describe('Catalog → Cart → Checkout', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
  });

  test('browsing the catalog shows the mocked products', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Product Catalog' })).toBeVisible();
    await expect(page.getByText('Classic Cotton T-Shirt')).toBeVisible();
    await expect(page.getByText('Wireless Headphones')).toBeVisible();
  });

  test('searching filters the catalog to matching products only', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel('Search products').fill('headphones');

    // The search input is intentionally debounced (300ms) - see
    // catalog.component.ts - so we wait for the filtered result rather
    // than asserting immediately.
    await expect(page.getByText('Wireless Headphones')).toBeVisible();
    await expect(page.getByText('Classic Cotton T-Shirt')).not.toBeVisible();
  });

  test('a full purchase: product detail → add to cart → checkout → confirmation', async ({
    page,
  }) => {
    await page.goto('/');

    // Open the first product's detail page
    await page.getByText('Classic Cotton T-Shirt').click();
    await expect(page.getByRole('heading', { name: 'Classic Cotton T-Shirt' })).toBeVisible();

    // Add it to the cart
    await page.getByRole('button', { name: 'Add to Cart' }).click();
    await expect(page.getByRole('button', { name: 'Added!' })).toBeVisible();

    // Go to the cart via the header link (client-side navigation) rather
    // than page.goto('/cart') - a hard navigation would reload the page
    // and wipe CartStore's in-memory state, since it's a plain Signal
    // Store with no persistence layer (correct app behaviour, just not
    // something a full page reload mid-test should trigger).
    await page.getByRole('link', { name: /Cart \(\d+\)/ }).click();
    await expect(page.getByText('Classic Cotton T-Shirt')).toBeVisible();
    await expect(page.getByText('Total (1 items):')).toBeVisible();

    // Proceed to checkout and fill in the required fields
    await page.getByRole('link', { name: 'Proceed to Checkout' }).click();
    await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible();

    await page.getByLabel('Full Name').fill('Anjali Kunder');
    await page.getByLabel('Email').fill('anjali@example.com');
    await page.getByLabel('Address').fill('Gustav Mahler Str 12');
    await page.getByLabel('City').fill('Leipzig');
    await page.getByLabel('Postal Code').fill('04109');
    await page.getByLabel('Card Number').fill('4111111111111111');
    await page.getByLabel('Expiry (MM/YY)').fill('12/28');
    await page.getByLabel('CVV').fill('123');

    await page.getByRole('button', { name: 'Place Order' }).click();

    // The confirmation screen shown after a valid submission
    await expect(page.getByRole('heading', { name: 'Order Placed!' })).toBeVisible();
  });

  test('checkout form shows validation errors for invalid input', async ({ page }) => {
    await page.goto('/');
    await page.getByText('Classic Cotton T-Shirt').click();
    await page.getByRole('button', { name: 'Add to Cart' }).click();

    // Same reasoning as the test above: navigate via clicks, not
    // page.goto(), so the in-memory cart survives to the checkout page.
    await page.getByRole('link', { name: /Cart \(\d+\)/ }).click();
    await page.getByRole('link', { name: 'Proceed to Checkout' }).click();
    await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible();

    // Touch a couple of fields with invalid values, then try to submit
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Email').blur();
    await page.getByLabel('Card Number').fill('123');
    await page.getByLabel('Card Number').blur();

    await expect(page.getByText(/valid email/i)).toBeVisible();
    await expect(page.getByText(/valid 16-digit card number/i)).toBeVisible();
  });
});
