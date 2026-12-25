import { randomUUID } from 'crypto';

export type User = {
    title: 'Mr' | 'Mrs';
    name: string;
    email: string;
    password: string;
    birthDay: string;
    birthMonth: string;
    birthYear: string;
    firstName: string;
    lastName: string;
    company: string;
    address1: string;
    address2: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
};

/**
 * Build a unique, made-up user so tests can run in parallel without sharing accounts
 */
export function buildUser(overrides: Partial<User> = {}): User {
    const id = randomUUID().slice(0, 8);

    return {
        title: 'Mr',
        name: `Test User ${id}`,
        email: `pw.${id}.${Date.now()}@example.com`,
        password: `Pw-${randomUUID()}`,
        birthDay: '10',
        birthMonth: '5',
        birthYear: '1990',
        firstName: 'Test',
        lastName: `User${id}`,
        company: 'Example Company',
        address1: '123 Example Street',
        address2: 'Unit 4',
        country: 'Canada',
        state: 'Ontario',
        city: 'Toronto',
        zipcode: 'M5V 1A1',
        mobileNumber: '5550100',
        ...overrides,
    };
}
