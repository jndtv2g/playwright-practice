import { test, expect } from '../../fixtures/test.fixtures';
import { ApiBody } from '../../utils/ApiClient';

type BrandsBody = ApiBody & { brands: { id: number; brand: string }[] };

test.describe('Brands API', () => {
    test('API03: Get all brands', async ({ api }) => {
        const { status, body } = await api.send<BrandsBody>('GET', 'brandsList');

        expect(status).toBe(200);
        expect(body.responseCode).toBe(200);
        expect(body.brands.length).toBeGreaterThan(0);
        for (const brand of body.brands) {
            expect(brand).toEqual({ id: expect.any(Number), brand: expect.stringMatching(/\S/) });
        }
    });

    test('API04: Reject PUT to the brands list', async ({ api }) => {
        const { body } = await api.send('PUT', 'brandsList');
        expect(body).toEqual({ responseCode: 405, message: 'This request method is not supported.' });
    });
});
