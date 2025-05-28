import { useState, useEffect } from 'react';
import { APIError } from '../handlers/CentralHandler'


export function useFetch<T>(
    fetchFn: () => Promise<T>,
    dependencies: any[] = []
): {
    data: T | null;
    loading: boolean;
    error: APIError | null;
    refetch: () => void;
    isNotFound: boolean;
} {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<APIError | null>(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetchFn();
            setData(result);
        } catch (err) {
            if (err instanceof APIError) {
                setError(err);
            } else {
                setError(new APIError(500, 'Unknown error'));
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, dependencies);

    return {
        data,
        loading,
        error,
        refetch: fetchData,
        isNotFound: error?.status === 404,
    };
}
