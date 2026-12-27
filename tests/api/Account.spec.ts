import { test, expect } from '../../fixtures/test.fixtures';
import { toAccountForm } from '../../utils/AccountApi';
import { ApiBody, ApiClient } from '../../utils/ApiClient';
import { User } from '../../utils/userFactory';

type UserBody = ApiBody & { user: Record<string, unknown> };

async function getUser(api: ApiClient, email: string): Promise<UserBody> {
    const { body } = await api.send<UserBody>('GET', 'getUserDetailByEmail', { params: { email } });
    return body;
}

/**
 * The details the API should return for a user. It never returns the password.
 */
function expectedDetails(user: User): Record<string, unknown> {
    return {
        id: expect.any(Number),
        name: user.name,
        email: user.email,
        title: user.title,
        birth_day: user.birthDay,
        birth_month: user.birthMonth,
        birth_year: user.birthYear,
        first_name: user.firstName,
        last_name: user.lastName,
        company: user.company,
        address1: user.address1,
        address2: user.address2,
        country: user.country,
        state: user.state,
        city: user.city,
        zipcode: user.zipcode,
    };
}

test.describe('Account API', () => {
    test('API11: Create an account', async ({ api, newUser }) => {
        const { body } = await api.send('POST', 'createAccount', { form: toAccountForm(newUser) });
        expect(body).toEqual({ responseCode: 201, message: 'User created!' });

        expect((await getUser(api, newUser.email)).responseCode).toBe(200);
    });

    test('API12: Delete an account', async ({ api, registeredUser }) => {
        const { body } = await api.send('DELETE', 'deleteAccount', {
            form: { email: registeredUser.email, password: registeredUser.password },
        });
        expect(body).toEqual({ responseCode: 200, message: 'Account deleted!' });

        expect((await getUser(api, registeredUser.email)).responseCode).toBe(404);
    });

    test('API13: Update an account', async ({ api, registeredUser }) => {
        const updatedUser: User = { ...registeredUser, company: 'Updated Company', city: 'Ottawa' };

        const { body } = await api.send('PUT', 'updateAccount', { form: toAccountForm(updatedUser) });
        expect(body).toEqual({ responseCode: 200, message: 'User updated!' });

        expect((await getUser(api, registeredUser.email)).user).toEqual(expectedDetails(updatedUser));
    });

    test('API14: Get account details by email', async ({ api, registeredUser }) => {
        const body = await getUser(api, registeredUser.email);
        expect(body.responseCode).toBe(200);
        expect(body.user).toEqual(expectedDetails(registeredUser));
    });
});
