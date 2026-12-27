import path from 'path';
import { test } from '../fixtures/test.fixtures';

test.describe('Contact us', () => {
    test('TC06: Submit the contact form with an attachment', async ({ homePage, contactUsPage, newUser }) => {
        await homePage.navigateToHomePage();
        await homePage.goToContactUsPage();
        await contactUsPage.verifyOnContactUsPage();

        await contactUsPage.submitForm({
            name: newUser.name,
            email: newUser.email,
            subject: 'Automated test',
            message: 'Submitted by an automated Playwright test.',
            filePath: path.join(__dirname, '../test-data/sample-upload.txt'),
        });
        await contactUsPage.verifyFormSubmitted();

        await contactUsPage.returnHome();
        await homePage.verifyOnHomePage();
    });
});
