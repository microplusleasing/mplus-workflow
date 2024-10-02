export interface IResponseBasic {
    status: number;
    message: string;
    data: {
        status: number;
        message: string;
        data: any[];
    }
}