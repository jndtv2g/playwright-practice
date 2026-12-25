import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Contact Us Page Object Model
 */
export class ContactUsPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    async verifyOnContactUsPage(): Promise<void> {
        await expect(this.page.getByRole('heading', { name: 'Get In Touch' })).toBeVisible();
    }

    /**
     * Fill in the form, attach a file, submit and accept the browser's confirm dialog
     */
    async submitForm(details: {
        name: string;
        email: string;
        subject: string;
        message: string;
        filePath: string;
    }): Promise<void> {
        await this.page.getByTestId('name').fill(details.name);
        await this.page.getByTestId('email').fill(details.email);
        await this.page.getByTestId('subject').fill(details.subject);
        await this.page.getByTestId('message').fill(details.message);
        await this.page.locator('input[name="upload_file"]').setInputFiles(details.filePath);

        this.page.once('dialog', (dialog) => dialog.accept());
        await this.page.getByTestId('submit-button').click();
    }

    async verifyFormSubmitted(): Promise<void> {
        await expect(this.page.locator('#contact-page .status')).toHaveText(
            'Success! Your details have been submitted successfully.',
        );
    }

    async returnHome(): Promise<void> {
        await this.clickAndWaitForURL(this.page.locator('#form-section a.btn-success'), /\.com\/$/);
    }
}
