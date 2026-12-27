import { test } from '../fixtures/test.fixtures';

test.describe('Sign in', () => {
    test.beforeEach(async ({ homePage, loginPage }) => {
        await homePage.navigateToHomePage();
        await homePage.goToLoginPage();
        await loginPage.verifyOnLoginPage();
    });

    test('TC02: Login with valid credentials', { tag: '@smoke' }, async ({
        homePage,
        loginPage,
        signupPage,
        registeredUser,
    }) => {
        await loginPage.login(registeredUser.email, registeredUser.password);
        await homePage.verifyLoggedInAs(registeredUser.name);

        await homePage.deleteAccount();
        await signupPage.verifyAccountDeleted();
    });

    test('TC03: Reject login with the wrong password', async ({ homePage, loginPage, registeredUser }) => {
        await loginPage.login(registeredUser.email, `${registeredUser.password}-wrong`);
        await loginPage.verifyLoginError();
        await homePage.verifyLoggedOut();
    });

    test('TC04: Logout', async ({ homePage, loginPage, registeredUser }) => {
        await loginPage.login(registeredUser.email, registeredUser.password);
        await homePage.verifyLoggedInAs(registeredUser.name);

        await homePage.logout();
        await loginPage.verifyOnLoginPage();
        await homePage.verifyLoggedOut();
    });
});
