export interface IResSendReworkRequestHeader {
    status: number;
    message: string;
    data: {
        status: number;
        message: string;
        data: any[];
    }
}