import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Home Page Object Model
 */
export class HomePage extends BasePage {
    private readonly banner: Locator;
    private readonly scrollUpArrow: Locator;
    private readonly recommendedItems: Locator;
    private readonly viewProductLinks: Locator;

    constructor(page: Page) {
        super(page);
        this.banner = page
            .locator('#slider-carousel .item.active')
            .getByRole('heading', { name: 'Full-Fledged practice website for Automation Engineers' });
        this.scrollUpArrow = page.locator('#scrollUp');
        this.recommendedItems = page.locator('.recommended_items');
        this.viewProductLinks = page.locator('.features_items a[href^="/product_details/"]');
    }

    /**
     * Navigate to the homepage
     */
    async navigateToHomePage(): Promise<void> {
        await this.page.goto('/', { waitUntil: 'domcontentloaded' });
        await this.verifyOnHomePage();
    }

    /**
     * Verify user is on home page
     */
    async verifyOnHomePage(): Promise<void> {
        await expect(this.page).toHaveTitle('Automation Exercise');
        await expect(this.page.locator('#slider-carousel')).toBeVisible();
    }

    /**
     * Open the detail page of a featured product
     */
    async viewProductByIndex(index: number): Promise<void> {
        await this.clickAndWaitForURL(this.viewProductLinks.nth(index), /\/product_details\/\d+$/);
    }

    /**
     * Add the first visible recommended item to the cart and return its name
     */
    async addRecommendedItemToCart(): Promise<string> {
        await this.recommendedItems.scrollIntoViewIfNeeded();
        await expect(this.recommendedItems.getByRole('heading', { name: 'recommended items' })).toBeVisible();

        // The carousel rotates by itself, so pin the product by id before clicking
        const visibleItem = this.recommendedItems.locator('.item.active .productinfo').first();
        const productId = await visibleItem.locator('.add-to-cart').getAttribute('data-product-id');
        const product = this.recommendedItems
            .locator('.productinfo')
            .filter({ has: this.page.locator(`[data-product-id="${productId}"]`) });
        const name = (await product.locator('p').innerText()).trim();
        await product.locator('.add-to-cart').click();
        return name;
    }

    async clickScrollUpArrow(): Promise<void> {
        await this.scrollUpArrow.click();
    }

    async scrollToTop(): Promise<void> {
        await this.page.evaluate(() => window.scrollTo(0, 0));
    }

    /**
     * Verify the page is back at the top with the banner on screen
     */
    async verifyScrolledToTop(): Promise<void> {
        await expect.poll(() => this.page.evaluate(() => window.scrollY)).toBe(0);
        await expect(this.banner).toBeInViewport();
    }
}
