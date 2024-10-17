import { IResponseBasic } from "@/interfaces/apis/i-response-basic";
interface BaseFetchResponse<T> {
    data: T;
    isError: boolean;
    message: string;
}

/* ... for now handle with only 'POST' and 'GET' method (you can addmore method type if you need)... */
export async function fetchapi<FetchResponseType, ApiResponseType extends { status: number; message: string; data: FetchResponseType }>(
    url: string,
    method: 'GET' | 'POST' = 'GET',
    body?: any
): Promise<{ responseData: ApiResponseType; isError: boolean }> {
    try {
        const options: RequestInit = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        if (!response.ok) {
            const error = await response.json();
            const responseData: ApiResponseType = {
                status: response.status,
                message: error.message,
                data: [] as FetchResponseType, // Adjust based on your requirements
            } as ApiResponseType;
            return { responseData, isError: true };
        }

        const data = await response.json() as FetchResponseType;
        const responseData: ApiResponseType = {
            status: response.status,
            message: 'Success',
            data
        } as ApiResponseType; // Now U will have status and message

        return { responseData, isError: false };
    } catch (e) {
        console.error(`Error (fetchData):`, e);
        const responseData: ApiResponseType = {
            status: 500,
            message: `Error (fetchData): ${e}`,
            data: [] as FetchResponseType, // Adjust based on your requirements
        } as ApiResponseType;
        return { responseData, isError: true };
    }
}

export async function fetchapi_basic<
    FetchResponseType,
    ApiResponseType extends { status: number; message: string; data: FetchResponseType }
>(
    url: string,
    method: 'GET' | 'POST' = 'GET',
    body?: any
): Promise<{ responseData: ApiResponseType; isError: boolean }> {
    try {
        const options: RequestInit = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        if (!response.ok) {
            const error = await response.json();
            const responseData: ApiResponseType = {
                status: response.status,
                message: error.message,
                data: [] as FetchResponseType, // Adjust based on your requirements
            } as ApiResponseType;
            return { responseData, isError: true };
        }

        // Here, we correctly destructure to get the relevant fields.
        const { status, message, data } = await response.json() as ApiResponseType;

        const responseData: ApiResponseType = {
            status,
            message,
            data, // We pass only the data part here, avoiding double nesting.
        } as ApiResponseType;

        return { responseData, isError: false };
    } catch (e) {
        console.error(`Error (fetchData):`, e);
        const responseData: ApiResponseType = {
            status: 500,
            message: `Error (fetchData): ${e}`,
            data: [] as FetchResponseType, // Adjust based on your requirements
        } as ApiResponseType;
        return { responseData, isError: true };
    }
}

export const commonFetch = async <T extends {message: string}>(url: string, method: 'POST' | 'GET', body?: any): Promise<BaseFetchResponse<T>> => {
    try {
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: body ? JSON.stringify(body) : undefined,
        });

        const responseData = await response.json() as T;

        if (!response.ok) {
            return {
                data: responseData,
                isError: true,
                message: responseData?.message || 'API Error',
            };
        }

        return {
            data: responseData,
            isError: false,
            message: 'Success',
        };
    } catch (error: any) {
        console.error(`Error in baseFetch:`, error);
        return {
            data: {} as T,
            isError: true,
            message: error.message || 'Fetch error',
        };
    }
};
