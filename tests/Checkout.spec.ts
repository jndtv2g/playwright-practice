import { test, expect } from '../fixtures/test.fixtures';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { SignupPage } from '../pages/SignupPage';
import { User } from '../utils/userFactory';

type Product = { name: string; price: number };

async function addFirstProductToCart(productsPage: ProductsPage, cartPage: CartPage): Promise<Product> {
    return test.step('Add a product and open the cart', async () => {
        await productsPage.goToProductsPage();
        const product = await productsPage.addProductToCartByIndex(0);
        await cartPage.continueShopping();
        await productsPage.goToCartPage();
        await cartPage.verifyOnCartPage();
        return product;
    });
}

async function register(loginPage: LoginPage, signupPage: SignupPage, user: User): Promise<void> {
    await test.step('Register a new account', async () => {
        await loginPage.startSignup(user.name, user.email);
        await signupPage.createAccount(user);
        await signupPage.verifyAccountCreated();
        await signupPage.clickContinue();
        await signupPage.verifyLoggedInAs(user.name);
    });
}

async function completeOrder(checkoutPage: CheckoutPage, user: User, product: Product): Promise<void> {
    await test.step('Review and pay for the order', async () => {
        await checkoutPage.verifyAddresses(user);
        await checkoutPage.verifyOrder(product);
        await checkoutPage.placeOrder('Automated test order.');
        await checkoutPage.pay(user.name);
        await checkoutPage.verifyOrderPlaced();
    });
}

test.describe('Checkout', () => {
    // These flows cross a dozen pages, which can take a minute when the site is slow
    test.describe.configure({ timeout: 120_000 });

    test.beforeEach(async ({ homePage }) => {
        await homePage.navigateToHomePage();
    });

    test('TC14: Place an order, registering during checkout', async ({
        productsPage,
        cartPage,
        loginPage,
        signupPage,
        checkoutPage,
        newUser,
    }) => {
        const product = await addFirstProductToCart(productsPage, cartPage);
        await cartPage.proceedToCheckoutAsGuest();
        await register(loginPage, signupPage, newUser);

        await cartPage.goToCartPage();
        await cartPage.proceedToCheckout();
        await completeOrder(checkoutPage, newUser, product);

        await checkoutPage.deleteAccount();
        await signupPage.verifyAccountDeleted();
    });

    test('TC15: Place an order, registering before checkout', async ({
        homePage,
        productsPage,
        cartPage,
        loginPage,
        signupPage,
        checkoutPage,
        newUser,
    }) => {
        await homePage.goToLoginPage();
        await register(loginPage, signupPage, newUser);

        const product = await addFirstProductToCart(productsPage, cartPage);
        await cartPage.proceedToCheckout();
        await completeOrder(checkoutPage, newUser, product);

        await checkoutPage.deleteAccount();
        await signupPage.verifyAccountDeleted();
    });

    test('TC16: Place an order, logging in before checkout', { tag: '@smoke' }, async ({
        homePage,
        productsPage,
        cartPage,
        loginPage,
        signupPage,
        checkoutPage,
        registeredUser,
    }) => {
        await homePage.goToLoginPage();
        await loginPage.login(registeredUser.email, registeredUser.password);
        await homePage.verifyLoggedInAs(registeredUser.name);

        const product = await addFirstProductToCart(productsPage, cartPage);
        await cartPage.proceedToCheckout();
        await completeOrder(checkoutPage, registeredUser, product);

        await checkoutPage.deleteAccount();
        await signupPage.verifyAccountDeleted();
    });

    test('TC23: Checkout addresses match the registered address', async ({
        homePage,
        productsPage,
        cartPage,
        loginPage,
        signupPage,
        checkoutPage,
        newUser,
    }) => {
        await homePage.goToLoginPage();
        await register(loginPage, signupPage, newUser);

        await addFirstProductToCart(productsPage, cartPage);
        await cartPage.proceedToCheckout();
        await checkoutPage.verifyAddresses(newUser);

        await checkoutPage.deleteAccount();
        await signupPage.verifyAccountDeleted();
    });

    test('TC24: Download the invoice after an order', async ({
        productsPage,
        cartPage,
        loginPage,
        signupPage,
        checkoutPage,
        newUser,
    }) => {
        const product = await addFirstProductToCart(productsPage, cartPage);
        await cartPage.proceedToCheckoutAsGuest();
        await register(loginPage, signupPage, newUser);

        await cartPage.goToCartPage();
        await cartPage.proceedToCheckout();
        await completeOrder(checkoutPage, newUser, product);

        const invoice = await checkoutPage.downloadInvoice();
        expect(invoice).toContain(`${newUser.firstName} ${newUser.lastName}`);
        expect(invoice).toContain(String(product.price));

        await signupPage.clickContinue();
        await checkoutPage.deleteAccount();
        await signupPage.verifyAccountDeleted();
    });
});
