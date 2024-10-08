import { IResUserinfo } from "@/interfaces/apis/users/i-res-userinfo";

export const fetchuserinfo = async () => {
    const response = await fetch('/api/auth/fetchuserinfo', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    const data = await response.json() as IResUserinfo

    if (!response.ok) {
        if (response.status === 403) {
            return { isError: true, message: 'Unauthorized', data: null };
        } else {
            return { isError: true, message: 'An error occurred', data: null };
        }
    }

    return { isError: false, message: 'Success', data };
}