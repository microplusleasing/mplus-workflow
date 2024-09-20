import { IResfetchloabyusername, IResfetchloabyusernameData } from "@/interfaces/apis/fetchloabyusername/i-res-fetchloabyusername";
import { IResponseError } from "@/interfaces/apis/i-response-error";

export const fetchloabyusername = async (userid: string): Promise<IResfetchloabyusername | IResponseError> => {
    try {
        const response = await fetch(`/api/auth/fetchloadbyuserid?username=${userid}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            const error = await response.json();
            const responseData = {
                status: response.status,
                message: error.message,
                data: {} as IResfetchloabyusernameData
            } as IResfetchloabyusername;
            return responseData;
        }


        const data = await response.json() as IResfetchloabyusername;
        return data
    } catch (e) {
        console.error('Error (fetchloabyusername):', e);
        return { err_message: 'Error (fetchloabyusername):', e } as IResponseError
    }

}