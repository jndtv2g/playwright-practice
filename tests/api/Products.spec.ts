import { test, expect } from '../../fixtures/test.fixtures';
import { ApiBody } from '../../utils/ApiClient';

type Product = {
    id: number;
    name: string;
    price: string;
    brand: string;
    category: { usertype: { usertype: string }; category: string };
};
type ProductsBody = ApiBody & { products: Product[] };

test.describe('Products API', () => {
    test('API01: Get all products', async ({ api }) => {
        const { status, body } = await api.send<ProductsBody>('GET', 'productsList');

        expect(status).toBe(200);
        expect(body.responseCode).toBe(200);
        expect(body.products.length).toBeGreaterThan(0);
        for (const product of body.products) {
            expect(product).toEqual({
                id: expect.any(Number),
                name: expect.stringMatching(/\S/),
                price: expect.stringMatching(/^Rs\. \d+$/),
                brand: expect.stringMatching(/\S/),
                category: {
                    usertype: { usertype: expect.stringMatching(/^(Women|Men|Kids)$/) },
                    category: expect.stringMatching(/\S/),
                },
            });
        }

        const ids = body.products.map((product) => product.id);
        expect(new Set(ids).size, 'product ids are unique').toBe(ids.length);
    });

    test('API02: Reject POST to the products list', async ({ api }) => {
        const { body } = await api.send('POST', 'productsList');
        expect(body).toEqual({ responseCode: 405, message: 'This request method is not supported.' });
    });

    test('API05: Search for a product', async ({ api }) => {
        const { body } = await api.send<ProductsBody>('POST', 'searchProduct', { form: { search_product: 'jean' } });

        expect(body.responseCode).toBe(200);
        expect(body.products.length).toBeGreaterThan(0);
        for (const product of body.products) {
            expect(`${product.name} ${product.category.category}`).toMatch(/jean/i);
        }
    });

    test('API06: Reject a search without a search term', async ({ api }) => {
        const { body } = await api.send('POST', 'searchProduct');
        expect(body).toEqual({
            responseCode: 400,
            message: 'Bad request, search_product parameter is missing in POST request.',
        });
    });
});
