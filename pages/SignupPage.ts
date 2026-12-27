import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { User } from '../utils/userFactory';

/**
 * Signup Page Object Model: account details form, plus the
 * "Account Created" and "Account Deleted" confirmation pages
 */
export class SignupPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    async verifyOnSignupPage(user: User): Promise<void> {
        await expect(this.page.getByRole('heading', { name: 'Enter Account Information' })).toBeVisible();
        await expect(this.page.getByTestId('name')).toHaveValue(user.name);
        await expect(this.page.getByTestId('email')).toHaveValue(user.email);
    }

    /**
     * Fill in every account and address field and submit the form
     */
    async createAccount(user: User): Promise<void> {
        await this.page.getByRole('radio', { name: `${user.title}.`, exact: true }).check();
        await this.page.getByTestId('password').fill(user.password);
        await this.page.getByTestId('days').selectOption(user.birthDay);
        await this.page.getByTestId('months').selectOption(user.birthMonth);
        await this.page.getByTestId('years').selectOption(user.birthYear);
        await this.page.getByLabel('Sign up for our newsletter!').check();
        await this.page.getByLabel('Receive special offers from our partners!').check();

        await this.page.getByTestId('first_name').fill(user.firstName);
        await this.page.getByTestId('last_name').fill(user.lastName);
        await this.page.getByTestId('company').fill(user.company);
        await this.page.getByTestId('address').fill(user.address1);
        await this.page.getByTestId('address2').fill(user.address2);
        await this.page.getByTestId('country').selectOption(user.country);
        await this.page.getByTestId('state').fill(user.state);
        await this.page.getByTestId('city').fill(user.city);
        await this.page.getByTestId('zipcode').fill(user.zipcode);
        await this.page.getByTestId('mobile_number').fill(user.mobileNumber);
        await this.page.getByTestId('create-account').click();
    }

    async verifyAccountCreated(): Promise<void> {
        await expect(this.page.getByTestId('account-created')).toHaveText('Account Created!');
    }

    async verifyAccountDeleted(): Promise<void> {
        await expect(this.page.getByTestId('account-deleted')).toHaveText('Account Deleted!');
    }

    async clickContinue(): Promise<void> {
        await this.clickAndWaitForURL(this.page.getByTestId('continue-button'), /\.com\/$/);
    }
}
