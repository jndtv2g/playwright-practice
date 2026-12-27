import { test as base } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ContactUsPage } from '../pages/ContactUsPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { ProductsPage } from '../pages/ProductsPage';
import { SignupPage } from '../pages/SignupPage';
import { AccountApi } from '../utils/AccountApi';
import { ApiClient } from '../utils/ApiClient';
import { AD_HOSTS, PRODUCT_PHOTOS } from '../utils/constants';
import { User, buildUser } from '../utils/userFactory';

/**
 * Custom fixtures that provide page objects and test users to tests
 */
type Fixtures = {
    homePage: HomePage;
    loginPage: LoginPage;
    signupPage: SignupPage;
    productsPage: ProductsPage;
    productDetailPage: ProductDetailPage;
    cartPage: CartPage;
    checkoutPage: CheckoutPage;
    contactUsPage: ContactUsPage;
    api: ApiClient;
    accountApi: AccountApi;
    newUser: User;
    registeredUser: User;
};

export const test = base.extend<Fixtures>({
    // Every page blocks ads and product photos (see utils/constants.ts)
    page: async ({ page }, use, testInfo) => {
        await page.route(AD_HOSTS, (route) => route.abort());
        await page.route(PRODUCT_PHOTOS, (route) => route.abort());

        // Label tests that met the site's "queue full" page, so an outage is
        // easy to tell apart from a real failure in the report
        page.on('response', (response) => {
            if (response.status() === 503 && response.request().isNavigationRequest()) {
                testInfo.annotations.push({ type: 'site overloaded', description: response.url() });
            }
        });

        await use(page);
    },

    homePage: async ({ page }, use) => {
        await use(new HomePage(page));
    },

    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    signupPage: async ({ page }, use) => {
        await use(new SignupPage(page));
    },

    productsPage: async ({ page }, use) => {
        await use(new ProductsPage(page));
    },

    productDetailPage: async ({ page }, use) => {
        await use(new ProductDetailPage(page));
    },

    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },

    checkoutPage: async ({ page }, use) => {
        await use(new CheckoutPage(page));
    },

    contactUsPage: async ({ page }, use) => {
        await use(new ContactUsPage(page));
    },

    api: async ({ request }, use) => {
        await use(new ApiClient(request));
    },

    accountApi: async ({ api }, use) => {
        await use(new AccountApi(api));
    },

    // Details for a user who has not signed up yet. If the test creates the
    // account, it is deleted afterwards, even when the test fails.
    newUser: async ({ accountApi }, use) => {
        const user = buildUser();
        await use(user);
        await accountApi.deleteAccount(user);
    },

    // A user whose account already exists
    registeredUser: async ({ accountApi, newUser }, use) => {
        await accountApi.createAccount(newUser);
        await use(newUser);
    },
});

export { expect } from '@playwright/test';
