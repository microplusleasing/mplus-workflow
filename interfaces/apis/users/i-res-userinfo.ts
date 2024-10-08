import { Userdata } from "@/lib/session";

export interface IResUserinfo {
    status: number;
    message: string;
    data: Userdata
}