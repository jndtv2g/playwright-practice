/**
 * Constants used across the test suite
 */
export const BASE_URL = process.env.BASE_URL ?? 'https://automationexercise.com';

/**
 * Ad and analytics hosts. The site is ad-supported, and the ads cover buttons
 * and rewrite page text, so they are blocked to keep the tests deterministic.
 */
export const AD_HOSTS =
    /^https?:\/\/([^/]+\.)?(googlesyndication\.com|doubleclick\.net|googleadservices\.com|google-analytics\.com|googletagmanager\.com|adtrafficquality\.google|fundingchoicesmessages\.google\.com)\//;

/**
 * Product photos. The site's small app server renders each one, so a listing page
 * costs it 30+ requests and it starts answering "queue full". No test checks the
 * photos, so they are blocked to keep the load down.
 */
export const PRODUCT_PHOTOS = /\/get_product_picture\/\d+$/;

/**
 * Made-up card details. The site does not process real payments.
 */
export const TEST_CARD = {
    number: '4242424242424242',
    cvc: '123',
    expiryMonth: '01',
    expiryYear: '2035',
};
