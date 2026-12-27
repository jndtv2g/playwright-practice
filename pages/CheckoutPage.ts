import { readFile } from 'fs/promises';
import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { TEST_CARD } from '../utils/constants';
import { User } from '../utils/userFactory';

/**
 * Checkout Page Object Model: address review, payment and order confirmation
 */
export class CheckoutPage extends BasePage {
    private readonly deliveryAddress: Locator;
    private readonly billingAddress: Locator;
    private readonly orderRows: Locator;
    private readonly orderTotal: Locator;

    constructor(page: Page) {
        super(page);
        this.deliveryAddress = page.locator('#address_delivery');
        this.billingAddress = page.locator('#address_invoice');
        this.orderRows = page.locator('#cart_info tbody tr[id^="product-"]');
        this.orderTotal = page.locator('#cart_info tbody tr:not([id]) .cart_total_price');
    }

    /**
     * Verify both addresses match the details given at registration
     */
    async verifyAddresses(user: User): Promise<void> {
        for (const address of [this.deliveryAddress, this.billingAddress]) {
            await expect(address.locator('li:not(.address_title)')).toHaveText([
                `${user.title}. ${user.firstName} ${user.lastName}`,
                user.company,
                user.address1,
                user.address2,
                `${user.city} ${user.state} ${user.zipcode}`,
                user.country,
                user.mobileNumber,
            ]);
        }
    }

    async verifyOrder(product: { name: string; price: number }): Promise<void> {
        await expect(this.orderRows).toHaveCount(1);
        await expect(this.orderRows.getByRole('link', { name: product.name, exact: true })).toBeVisible();
        await expect(this.orderTotal).toHaveText(`Rs. ${product.price}`);
    }

    async placeOrder(comment: string): Promise<void> {
        await this.page.locator('textarea[name="message"]').fill(comment);
        await this.clickAndWaitForURL(this.page.getByRole('link', { name: 'Place Order' }), /\/payment$/);
    }

    async pay(nameOnCard: string): Promise<void> {
        await this.page.getByTestId('name-on-card').fill(nameOnCard);
        await this.page.getByTestId('card-number').fill(TEST_CARD.number);
        await this.page.getByTestId('cvc').fill(TEST_CARD.cvc);
        await this.page.getByTestId('expiry-month').fill(TEST_CARD.expiryMonth);
        await this.page.getByTestId('expiry-year').fill(TEST_CARD.expiryYear);
        await this.page.getByTestId('pay-button').click();
    }

    /**
     * Verify the confirmation page. The "Your order has been placed successfully!"
     * message only flashes before the redirect, so the page after it is checked.
     */
    async verifyOrderPlaced(): Promise<void> {
        await expect(this.page).toHaveURL(/\/payment_done\/\d+$/);
        await expect(this.page.getByTestId('order-placed')).toHaveText('Order Placed!');
        await expect(this.page.getByText('Your order has been confirmed!')).toBeVisible();
    }

    /**
     * Download the invoice and return its text
     */
    async downloadInvoice(): Promise<string> {
        const downloadPromise = this.page.waitForEvent('download');
        await this.page.getByRole('link', { name: 'Download Invoice' }).click();
        const download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('invoice.txt');
        return readFile(await download.path(), 'utf8');
    }
}
