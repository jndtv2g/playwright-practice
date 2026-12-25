import { test, expect } from '../fixtures/test.fixtures';

test.describe('Cart', () => {
    test.beforeEach(async ({ homePage }) => {
        await homePage.navigateToHomePage();
    });

    test('TC11: Subscribe from the cart page footer', async ({ homePage, cartPage, newUser }) => {
        await homePage.goToCartPage();
        await cartPage.scrollToFooter();
        await cartPage.subscribe(newUser.email);
        await cartPage.verifySubscribed();
    });

    test('TC12: Add two products to the cart', { tag: '@smoke' }, async ({ homePage, productsPage, cartPage }) => {
        await homePage.goToProductsPage();
        const first = await productsPage.addProductToCartByIndex(0);
        await cartPage.continueShopping();
        const second = await productsPage.addProductToCartByIndex(1);
        await cartPage.viewCartFromDialog();

        await cartPage.verifyProducts([first.name, second.name]);
        await cartPage.verifyPricing(first.name, first.price, 1);
        await cartPage.verifyPricing(second.name, second.price, 1);
    });

    test('TC13: Add a product with a custom quantity', async ({ homePage, productDetailPage, cartPage }) => {
        await homePage.viewProductByIndex(0);
        await productDetailPage.verifyProductDetails();
        const productName = await productDetailPage.getProductName();
        await productDetailPage.addToCart(4);
        await cartPage.viewCartFromDialog();

        await cartPage.verifyProducts([productName]);
        await cartPage.verifyQuantity(productName, 4);
    });

    test('TC17: Remove a product from the cart', async ({ homePage, productsPage, cartPage }) => {
        await homePage.goToProductsPage();
        const product = await productsPage.addProductToCartByIndex(0);
        await cartPage.viewCartFromDialog();
        await cartPage.verifyProducts([product.name]);

        await cartPage.removeProduct(product.name);
        await cartPage.verifyEmpty();
    });

    test('TC20: Keep searched products in the cart after login', async ({
        homePage,
        productsPage,
        cartPage,
        loginPage,
        registeredUser,
    }) => {
        await homePage.goToProductsPage();
        await productsPage.searchProduct('jeans');
        await productsPage.verifyListingTitle('Searched Products');

        const productNames = await productsPage.getProductNames();
        expect(productNames.length).toBeGreaterThan(0);
        for (let index = 0; index < productNames.length; index++) {
            await productsPage.addProductToCartByIndex(index);
            await cartPage.continueShopping();
        }

        await homePage.goToCartPage();
        await cartPage.verifyProducts(productNames);

        await homePage.goToLoginPage();
        await loginPage.login(registeredUser.email, registeredUser.password);
        await homePage.verifyLoggedInAs(registeredUser.name);

        await homePage.goToCartPage();
        await cartPage.verifyProducts(productNames);
    });
});
