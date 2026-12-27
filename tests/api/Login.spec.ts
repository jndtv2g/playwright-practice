import { test, expect } from '../../fixtures/test.fixtures';

test.describe('Login API', () => {
    test('API07: Verify login with valid details', async ({ api, registeredUser }) => {
        const { body } = await api.send('POST', 'verifyLogin', {
            form: { email: registeredUser.email, password: registeredUser.password },
        });
        expect(body).toEqual({ responseCode: 200, message: 'User exists!' });
    });

    test('API08: Reject login without an email', async ({ api, newUser }) => {
        const { body } = await api.send('POST', 'verifyLogin', { form: { password: newUser.password } });
        expect(body).toEqual({
            responseCode: 400,
            message: 'Bad request, email or password parameter is missing in POST request.',
        });
    });

    test('API09: Reject DELETE to verify login', async ({ api }) => {
        const { body } = await api.send('DELETE', 'verifyLogin');
        expect(body).toEqual({ responseCode: 405, message: 'This request method is not supported.' });
    });

    test('API10: Reject login for an unknown user', async ({ api, newUser }) => {
        const { body } = await api.send('POST', 'verifyLogin', {
            form: { email: newUser.email, password: newUser.password },
        });
        expect(body).toEqual({ responseCode: 404, message: 'User not found!' });
    });
});
