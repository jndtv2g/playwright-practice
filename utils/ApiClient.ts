import { APIRequestContext } from '@playwright/test';

export type ApiBody = { responseCode: number; message?: string };

export type ApiResult<T extends ApiBody = ApiBody> = {
    /** HTTP status, which this site leaves at 200 even for errors */
    status: number;
    /** Parsed JSON body. The real result code is `body.responseCode`. */
    body: T;
};

/**
 * Thin client for the site's public API (https://automationexercise.com/api_list)
 */
export class ApiClient {
    constructor(private readonly request: APIRequestContext) {}

    /**
     * Send a request, trying again while the site is overloaded. A 503 means the
     * request was turned away before it was handled, so repeating it is safe.
     */
    async send<T extends ApiBody = ApiBody>(
        method: 'GET' | 'POST' | 'PUT' | 'DELETE',
        endpoint: string,
        data: { form?: Record<string, string>; params?: Record<string, string> } = {},
    ): Promise<ApiResult<T>> {
        const maxAttempts = 5;
        for (let attempt = 1; ; attempt++) {
            const response = await this.request.fetch(`/api/${endpoint}`, { method, ...data });
            if (response.status() === 503 && attempt < maxAttempts) {
                await new Promise((resolve) => setTimeout(resolve, 2_000));
                continue;
            }

            const text = await response.text();
            try {
                return { status: response.status(), body: JSON.parse(text) as T };
            } catch {
                throw new Error(`${method} ${endpoint} did not return JSON: HTTP ${response.status()} ${text.slice(0, 200)}`);
            }
        }
    }
}
