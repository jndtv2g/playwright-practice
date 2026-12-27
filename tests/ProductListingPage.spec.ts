import { test, expect } from '../fixtures/test.fixtures';

test.describe('Product listing page', () => {
    test.beforeEach(async ({ homePage, productsPage }) => {
        await homePage.navigateToHomePage();
        await homePage.goToProductsPage();
        await productsPage.verifyOnProductsPage();
    });

    test('TC09: Search for a product', { tag: '@smoke' }, async ({ productsPage, request }) => {
        const searchTerm = 'jeans';

        await productsPage.searchProduct(searchTerm);
        await productsPage.verifyListingTitle('Searched Products');

        // The site's own search API is the source of truth for what should be listed
        const response = await request.post('/api/searchProduct', { form: { search_product: searchTerm } });
        const { products } = (await response.json()) as { products: { name: string }[] };
        const expectedNames = products.map((product) => product.name.trim());

        expect(expectedNames.length).toBeGreaterThan(0);
        expect((await productsPage.getProductNames()).sort()).toEqual(expectedNames.sort());
    });

    test('TC18: Browse products by category', async ({ productsPage }) => {
        await productsPage.openCategory('Women', 'Dress');
        await productsPage.verifyListingTitle('Women - Dress Products');
        await productsPage.verifyProductsAreListed();

        await productsPage.openCategory('Men', 'Tshirts');
        await productsPage.verifyListingTitle('Men - Tshirts Products');
        await productsPage.verifyProductsAreListed();
    });

    test('TC19: Browse products by brand', async ({ productsPage }) => {
        for (const brand of ['Polo', 'Madame']) {
            const expectedCount = await productsPage.getBrandProductCount(brand);
            await productsPage.openBrand(brand);
            await productsPage.verifyListingTitle(`Brand - ${brand} Products`);
            await productsPage.verifyProductCount(expectedCount);
        }
    });
});
