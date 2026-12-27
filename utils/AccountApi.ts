import { ApiClient, ApiResult } from './ApiClient';
import { User } from './userFactory';

/**
 * Convert a user to the field names the account endpoints expect
 */
export function toAccountForm(user: User): Record<string, string> {
    return {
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
    };
}

/**
 * Creates and deletes accounts through the site's public API, so tests that only
 * need an account to exist do not have to go through the signup form
 */
export class AccountApi {
    constructor(private readonly api: ApiClient) {}

    async createAccount(user: User): Promise<void> {
        const result = await this.api.send('POST', 'createAccount', { form: toAccountForm(user) });
        this.expectCode(result, [201], 'create account');
    }

    /**
     * Delete an account. An account that is already gone is not an error.
     */
    async deleteAccount(user: User): Promise<void> {
        const result = await this.api.send('DELETE', 'deleteAccount', {
            form: { email: user.email, password: user.password },
        });
        this.expectCode(result, [200, 404], 'delete account');
    }

    private expectCode({ body }: ApiResult, allowed: number[], action: string): void {
        if (!allowed.includes(body.responseCode)) {
            throw new Error(`Could not ${action}: ${JSON.stringify(body)}`);
        }
    }
}
