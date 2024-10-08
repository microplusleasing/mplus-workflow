import { IResFetchLoaSubjectList } from "@/interfaces/apis/loa-setting/fetchloasubjectlist/i-res-fetchloasubjectlist";
import { fetchapi_basic } from "./mssql-service";
import { X_SUBJECT_LOA } from "@prisma/client";

export const fetchloasubjectlist = async (req: any): Promise<{ responseData: IResFetchLoaSubjectList, isError: boolean }> => {
    return fetchapi_basic<X_SUBJECT_LOA[], IResFetchLoaSubjectList>(`/api/auth/fetchloasubjectlist`, 'POST', req);
};