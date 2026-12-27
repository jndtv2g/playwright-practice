import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Products Page Object Model: the full product list, search results,
 * and the category and brand listings, which share one layout
 */
export class ProductsPage extends BasePage {
    private readonly listingTitle: Locator;
    private readonly productCards: Locator;
    private readonly searchInput: Locator;
    private readonly searchButton: Locator;
    private readonly categories: Locator;
    private readonly brands: Locator;

    constructor(page: Page) {
        super(page);
        this.listingTitle = page.locator('.features_items > h2.title');
        this.productCards = page.locator('.features_items .product-image-wrapper');
        this.searchInput = page.locator('#search_product');
        this.searchButton = page.locator('#submit_search');
        this.categories = page.locator('#accordian'); // The typo is the site's own
        this.brands = page.locator('.brands_products');
    }

    /**
     * Verify user is on products page
     */
    async verifyOnProductsPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/products$/);
        await this.verifyListingTitle('All Products');
        await this.verifyProductsAreListed();
    }

    /**
     * Verify the heading above the listing. CSS changes its case, so case is ignored.
     */
    async verifyListingTitle(title: string): Promise<void> {
        await expect(this.listingTitle).toHaveText(title, { ignoreCase: true });
    }

    async verifyProductsAreListed(): Promise<void> {
        await expect(this.productCards.first()).toBeVisible();
    }

    /**
     * Search for a product
     */
    async searchProduct(searchTerm: string): Promise<void> {
        await this.searchInput.fill(searchTerm);
        await this.clickAndWaitForURL(this.searchButton, /\/products\?search=/);
    }

    /**
     * Get the names of all listed products
     */
    async getProductNames(): Promise<string[]> {
        const names = await this.productCards.locator('.productinfo p').allInnerTexts();
        return names.map((name) => name.trim());
    }

    /**
     * Open the detail page of a specific product by index
     */
    async clickProductByIndex(index: number): Promise<void> {
        const link = this.productCards.nth(index).getByRole('link', { name: 'View Product' });
        await this.clickAndWaitForURL(link, /\/product_details\/\d+$/);
    }

    /**
     * Hover over a product and add it to the cart from the overlay
     */
    async addProductToCartByIndex(index: number): Promise<{ name: string; price: number }> {
        const card = this.productCards.nth(index);
        const name = (await card.locator('.productinfo p').innerText()).trim();
        const price = Number((await card.locator('.productinfo h2').innerText()).replace(/\D/g, ''));
        await card.locator('.single-products').hover();
        await card.locator('.product-overlay .add-to-cart').click();
        return { name, price };
    }

    async openCategory(category: string, subcategory: string): Promise<void> {
        await this.categories.locator(`a[href="#${category}"]`).click();
        const link = this.categories.locator(`#${category}`).getByRole('link', { name: subcategory });
        await this.clickAndWaitForURL(link, /\/category_products\/\d+$/);
    }

    async openBrand(brand: string): Promise<void> {
        await this.clickAndWaitForURL(this.brands.locator(`a[href="/brand_products/${brand}"]`), /\/brand_products\//);
    }

    /**
     * Get the number of products the sidebar claims a brand has
     */
    async getBrandProductCount(brand: string): Promise<number> {
        const count = await this.brands.locator(`a[href="/brand_products/${brand}"] span`).innerText();
        return Number(count.replace(/\D/g, ''));
    }

    async verifyProductCount(count: number): Promise<void> {
        await expect(this.productCards).toHaveCount(count);
    }
}
