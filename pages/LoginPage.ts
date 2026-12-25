import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Login Page Object Model. The page holds both the login and the signup form.
 */
export class LoginPage extends BasePage {
    private readonly emailField: Locator;
    private readonly passwordField: Locator;
    private readonly loginButton: Locator;
    private readonly signupNameField: Locator;
    private readonly signupEmailField: Locator;
    private readonly signupButton: Locator;

    constructor(page: Page) {
        super(page);
        this.emailField = page.getByTestId('login-email');
        this.passwordField = page.getByTestId('login-password');
        this.loginButton = page.getByTestId('login-button');
        this.signupNameField = page.getByTestId('signup-name');
        this.signupEmailField = page.getByTestId('signup-email');
        this.signupButton = page.getByTestId('signup-button');
    }

    /**
     * Verify that the user is on the login page
     */
    async verifyOnLoginPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/login$/);
        await expect(this.page.getByRole('heading', { name: 'Login to your account' })).toBeVisible();
        await expect(this.page.getByRole('heading', { name: 'New User Signup!' })).toBeVisible();
    }

    /**
     * Login with email and password
     */
    async login(email: string, password: string): Promise<void> {
        await this.emailField.fill(email);
        await this.passwordField.fill(password);
        await this.loginButton.click();
    }

    /**
     * Submit the first step of signup
     */
    async startSignup(name: string, email: string): Promise<void> {
        await this.signupNameField.fill(name);
        await this.signupEmailField.fill(email);
        await this.signupButton.click();
    }

    async verifyLoginError(): Promise<void> {
        await expect(this.page.getByText('Your email or password is incorrect!')).toBeVisible();
    }

    async verifyEmailAlreadyExistsError(): Promise<void> {
        await expect(this.page.getByText('Email Address already exist!')).toBeVisible();
    }
}
