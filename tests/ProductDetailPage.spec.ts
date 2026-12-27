import { test } from '../fixtures/test.fixtures';

test.describe('Product detail page', () => {
    test.beforeEach(async ({ homePage, productsPage }) => {
        await homePage.navigateToHomePage();
        await homePage.goToProductsPage();
        await productsPage.verifyOnProductsPage();
        await productsPage.clickProductByIndex(0);
    });

    test('TC08: View product details', { tag: '@smoke' }, async ({ productDetailPage }) => {
        await productDetailPage.verifyProductDetails();
    });

    test('TC21: Submit a product review', async ({ productDetailPage, newUser }) => {
        await productDetailPage.submitReview(newUser.name, newUser.email, 'Automated test review.');
        await productDetailPage.verifyReviewSubmitted();
    });
});
