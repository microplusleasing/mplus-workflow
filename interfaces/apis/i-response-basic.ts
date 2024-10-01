export interface IResponseBasic {
    status: number;
    message: string;
    data: { error: any; success?: undefined } | { success: any; error?: undefined };
}