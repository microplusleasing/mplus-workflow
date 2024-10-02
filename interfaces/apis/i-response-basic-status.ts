export interface IResponseBasicstatus {
    status: number;
    message: string;
    data: { error: any; success?: undefined } | { success: any; error?: undefined };
}