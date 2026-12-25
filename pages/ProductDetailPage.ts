import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Product Detail Page Object Model
 */
export class ProductDetailPage extends BasePage {
    private readonly details: Locator;
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;

    constructor(page: Page) {
        super(page);
        this.details = page.locator('.product-information');
        this.quantityInput = page.locator('#quantity');
        this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    }

    /**
     * Verify name, category, price, availability, condition and brand are shown
     */
    async verifyProductDetails(): Promise<void> {
        await expect(this.page).toHaveURL(/\/product_details\/\d+$/);
        await expect(this.details.getByRole('heading')).toHaveText(/\S/);
        await expect(this.details.getByText(/^Category: \S/)).toBeVisible();
        await expect(this.details.getByText(/^Rs\. \d+$/)).toBeVisible();
        await expect(this.details.locator('p', { hasText: 'Availability:' })).toHaveText(/Availability: \S/);
        await expect(this.details.locator('p', { hasText: 'Condition:' })).toHaveText(/Condition: \S/);
        await expect(this.details.locator('p', { hasText: 'Brand:' })).toHaveText(/Brand: \S/);
    }

    async getProductName(): Promise<string> {
        return (await this.details.getByRole('heading').innerText()).trim();
    }

    async addToCart(quantity = 1): Promise<void> {
        await this.quantityInput.fill(String(quantity));
        await this.addToCartButton.click();
    }

    async submitReview(name: string, email: string, review: string): Promise<void> {
        await expect(this.page.getByRole('link', { name: 'Write Your Review' })).toBeVisible();
        await this.page.locator('#name').fill(name);
        await this.page.locator('#email').fill(email);
        await this.page.locator('#review').fill(review);
        await this.page.locator('#button-review').click();
    }

    async verifyReviewSubmitted(): Promise<void> {
        await expect(this.page.getByText('Thank you for your review.')).toBeVisible();
    }
}
