import { Locator, Page, expect } from '@playwright/test';

/**
 * Base Page class: navigation bar, footer and helpers shared by every page
 */
export class BasePage {
    protected readonly page: Page;
    private readonly navBar: Locator;
    private readonly footer: Locator;

    constructor(page: Page) {
        this.page = page;
        this.navBar = page.locator('#header .navbar-nav');
        this.footer = page.locator('#footer');
    }

    /**
     * Click a link and wait until the new page's DOM and scripts are ready, so the
     * site's click handlers are attached before the test carries on. Waiting for
     * the full "load" event would let one slow image fail a test.
     */
    protected async clickAndWaitForURL(link: Locator, url: RegExp): Promise<void> {
        await link.click();
        await this.page.waitForURL(url, { waitUntil: 'domcontentloaded' });
    }

    // *************** Navigation bar *************** //

    async goToHomePage(): Promise<void> {
        await this.clickAndWaitForURL(this.navBar.locator('a[href="/"]'), /\.com\/$/);
    }

    async goToLoginPage(): Promise<void> {
        await this.clickAndWaitForURL(this.navBar.locator('a[href="/login"]'), /\/login$/);
    }

    async goToProductsPage(): Promise<void> {
        await this.clickAndWaitForURL(this.navBar.locator('a[href="/products"]'), /\/products$/);
    }

    async goToCartPage(): Promise<void> {
        await this.clickAndWaitForURL(this.navBar.locator('a[href="/view_cart"]'), /\/view_cart$/);
    }

    async goToContactUsPage(): Promise<void> {
        await this.clickAndWaitForURL(this.navBar.locator('a[href="/contact_us"]'), /\/contact_us$/);
    }

    async goToTestCasesPage(): Promise<void> {
        await this.clickAndWaitForURL(this.navBar.locator('a[href="/test_cases"]'), /\/test_cases$/);
    }

    async logout(): Promise<void> {
        await this.clickAndWaitForURL(this.navBar.locator('a[href="/logout"]'), /\/login$/);
    }

    async deleteAccount(): Promise<void> {
        await this.clickAndWaitForURL(this.navBar.locator('a[href="/delete_account"]'), /\/delete_account$/);
    }

    async verifyLoggedInAs(name: string): Promise<void> {
        await expect(this.navBar.getByText('Logged in as')).toHaveText(`Logged in as ${name}`);
    }

    async verifyLoggedOut(): Promise<void> {
        await expect(this.navBar.locator('a[href="/login"]')).toBeVisible();
        await expect(this.navBar.getByText('Logged in as')).toHaveCount(0);
    }

    // *************** Footer *************** //

    async scrollToFooter(): Promise<void> {
        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await expect(this.footer.getByRole('heading', { name: 'Subscription' })).toBeInViewport();
    }

    async subscribe(email: string): Promise<void> {
        await this.footer.locator('#susbscribe_email').fill(email); // The typo is the site's own
        await this.footer.locator('#subscribe').click();
    }

    async verifySubscribed(): Promise<void> {
        await expect(this.footer.getByText('You have been successfully subscribed!')).toBeVisible();
    }
}
