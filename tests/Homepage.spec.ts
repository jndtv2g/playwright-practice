import { test, expect } from '../fixtures/test.fixtures';

test.describe('Homepage', () => {
    test.beforeEach(async ({ homePage }) => {
        await homePage.navigateToHomePage();
    });

    test('TC07: Navigate to the Test Cases page', { tag: '@smoke' }, async ({ homePage, page }) => {
        await homePage.goToTestCasesPage();
        await expect(page).toHaveTitle(/Test Cases/);
        await expect(page.getByRole('heading', { name: 'Test Cases', exact: true })).toBeVisible();
    });

    test('TC10: Subscribe from the homepage footer', async ({ homePage, newUser }) => {
        await homePage.scrollToFooter();
        await homePage.subscribe(newUser.email);
        await homePage.verifySubscribed();
    });

    test('TC22: Add a recommended item to the cart', async ({ homePage, cartPage }) => {
        const productName = await homePage.addRecommendedItemToCart();
        await cartPage.viewCartFromDialog();
        await cartPage.verifyProducts([productName]);
    });

    test('TC25: Scroll up with the arrow button', async ({ homePage }) => {
        await homePage.scrollToFooter();
        await homePage.clickScrollUpArrow();
        await homePage.verifyScrolledToTop();
    });

    test('TC26: Scroll up without the arrow button', async ({ homePage }) => {
        await homePage.scrollToFooter();
        await homePage.scrollToTop();
        await homePage.verifyScrolledToTop();
    });
});
