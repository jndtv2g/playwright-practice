import { test } from '../fixtures/test.fixtures';

test.describe('Register', () => {
    test.beforeEach(async ({ homePage, loginPage }) => {
        await homePage.navigateToHomePage();
        await homePage.goToLoginPage();
        await loginPage.verifyOnLoginPage();
    });

    test('TC01: Register a new user, then delete the account', { tag: '@smoke' }, async ({
        homePage,
        loginPage,
        signupPage,
        newUser,
    }) => {
        await loginPage.startSignup(newUser.name, newUser.email);
        await signupPage.verifyOnSignupPage(newUser);
        await signupPage.createAccount(newUser);
        await signupPage.verifyAccountCreated();
        await signupPage.clickContinue();
        await homePage.verifyLoggedInAs(newUser.name);

        await homePage.deleteAccount();
        await signupPage.verifyAccountDeleted();
        await signupPage.clickContinue();
        await homePage.verifyLoggedOut();
    });

    test('TC05: Reject signup with an existing email', async ({ loginPage, registeredUser }) => {
        await loginPage.startSignup(registeredUser.name, registeredUser.email);
        await loginPage.verifyEmailAlreadyExistsError();
    });
});
