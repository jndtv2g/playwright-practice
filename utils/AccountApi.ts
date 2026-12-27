import { APIRequestContext, APIResponse } from '@playwright/test';
import { User } from './userFactory';

/**
 * Creates and deletes accounts through the site's public API, so tests that only
 * need an account to exist do not have to go through the signup form.
 *
 * The API always answers HTTP 200 and puts the real status in `responseCode`.
 */
export class AccountApi {
    constructor(private readonly request: APIRequestContext) {}

    async createAccount(user: User): Promise<void> {
        const response = await this.send('post', '/api/createAccount', {
            name: user.name,
            email: user.email,
            password: user.password,
            title: user.title,
            birth_date: user.birthDay,
            birth_month: user.birthMonth,
            birth_year: user.birthYear,
            firstname: user.firstName,
            lastname: user.lastName,
            company: user.company,
            address1: user.address1,
            address2: user.address2,
            country: user.country,
            state: user.state,
            city: user.city,
            zipcode: user.zipcode,
            mobile_number: user.mobileNumber,
        });
        await this.expectCode(response, [201], 'create account');
    }

    /**
     * Delete an account. An account that is already gone is not an error.
     */
    async deleteAccount(user: User): Promise<void> {
        const response = await this.send('delete', '/api/deleteAccount', {
            email: user.email,
            password: user.password,
        });
        await this.expectCode(response, [200, 404], 'delete account');
    }

    /**
     * Send a request, trying again while the site is overloaded. A 503 means the
     * request was turned away before it was handled, so repeating it is safe.
     */
    private async send(method: 'post' | 'delete', url: string, form: Record<string, string>): Promise<APIResponse> {
        const maxAttempts = 5;
        for (let attempt = 1; ; attempt++) {
            const response = await this.request[method](url, { form });
            if (response.status() !== 503 || attempt === maxAttempts) {
                return response;
            }
            await new Promise((resolve) => setTimeout(resolve, 2_000));
        }
    }

    private async expectCode(response: APIResponse, allowed: number[], action: string): Promise<void> {
        const body = await response.text();
        let code: number | undefined;
        try {
            code = JSON.parse(body).responseCode;
        } catch {
            // Not JSON: reported below
        }
        if (code === undefined || !allowed.includes(code)) {
            throw new Error(`Could not ${action}: HTTP ${response.status()} ${body.slice(0, 200)}`);
        }
    }
}
