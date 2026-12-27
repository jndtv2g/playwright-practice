# Fixtures

Import `test` and `expect` from here instead of `@playwright/test`:

```typescript
import { test } from '../fixtures/test.fixtures';

test('Login', async ({ homePage, loginPage, registeredUser }) => {
    await homePage.navigateToHomePage();
    await homePage.goToLoginPage();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await homePage.verifyLoggedInAs(registeredUser.name);
});
```

| Fixture | Provides |
| --- | --- |
| `homePage`, `loginPage`, `signupPage`, `productsPage`, `productDetailPage`, `cartPage`, `checkoutPage`, `contactUsPage` | Page objects |
| `newUser` | Generated details for a user who has not signed up yet |
| `registeredUser` | The same user with an account already created |
| `api` | Client that sends requests to the site's API and returns the status and JSON body |
| `accountApi` | Client that creates and deletes accounts through the site's API |

Any account made with `newUser` or `registeredUser` is deleted when the test ends.
