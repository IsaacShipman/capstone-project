const BASE_URL = 'http://localhost:8000';

export class APIError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

export async function request<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
        ...options,
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new APIError(response.status, errorText);
    }

    return response.status === 204 ? (null as unknown as T) : response.json();
}
