import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Cart Page Object Model, including the "Added!" dialog that leads to the cart
 */
export class CartPage extends BasePage {
    private readonly addedDialog: Locator;
    private readonly rows: Locator;
    private readonly checkoutButton: Locator;

    constructor(page: Page) {
        super(page);
        this.addedDialog = page.locator('#cartModal');
        this.rows = page.locator('#cart_info_table tbody tr');
        this.checkoutButton = page.getByText('Proceed To Checkout');
    }

    // *************** "Added!" dialog *************** //

    async continueShopping(): Promise<void> {
        await this.addedDialog.getByRole('button', { name: 'Continue Shopping' }).click();
        await expect(this.addedDialog).toBeHidden();
    }

    async viewCartFromDialog(): Promise<void> {
        await this.clickAndWaitForURL(this.addedDialog.getByRole('link', { name: 'View Cart' }), /\/view_cart$/);
    }

    // *************** Cart *************** //

    private row(productName: string): Locator {
        return this.rows.filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
    }

    async verifyOnCartPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/view_cart$/);
        await expect(this.page.locator('.breadcrumb .active')).toHaveText('Shopping Cart');
    }

    /**
     * Verify the cart holds exactly these products, in any order
     */
    async verifyProducts(productNames: string[]): Promise<void> {
        await expect(this.rows).toHaveCount(productNames.length);
        for (const name of productNames) {
            await expect(this.row(name)).toBeVisible();
        }
    }

    async verifyQuantity(productName: string, quantity: number): Promise<void> {
        await expect(this.row(productName).locator('.cart_quantity')).toHaveText(String(quantity));
    }

    /**
     * Verify unit price, quantity and line total of a product
     */
    async verifyPricing(productName: string, price: number, quantity: number): Promise<void> {
        const row = this.row(productName);
        await expect(row.locator('.cart_price')).toHaveText(`Rs. ${price}`);
        await this.verifyQuantity(productName, quantity);
        await expect(row.locator('.cart_total')).toHaveText(`Rs. ${price * quantity}`);
    }

    async removeProduct(productName: string): Promise<void> {
        await this.row(productName).locator('.cart_quantity_delete').click();
    }

    async verifyEmpty(): Promise<void> {
        await expect(this.page.getByText('Cart is empty!')).toBeVisible();
        await expect(this.rows).toHaveCount(0);
    }

    /**
     * Proceed to checkout as a logged-in user
     */
    async proceedToCheckout(): Promise<void> {
        await this.clickAndWaitForURL(this.checkoutButton, /\/checkout$/);
    }

    /**
     * Proceed to checkout as a guest: the site asks for an account first
     */
    async proceedToCheckoutAsGuest(): Promise<void> {
        await this.checkoutButton.click();
        const dialog = this.page.locator('#checkoutModal');
        await this.clickAndWaitForURL(dialog.getByRole('link', { name: 'Register / Login' }), /\/login$/);
    }
}
