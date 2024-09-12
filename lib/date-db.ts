"use server"

import { obj_key_tolowercase } from "@/util/apiutility";
import { getDbConnection } from "./db";
import { NextResponse } from "next/server";

interface Iquerycurrentdate {
    current_date: Date
}

export const getCurrentDateFromServer = async (): Promise<Date | null> => {
    // Your logic to get the current date from the server
    try {

        let connectiondb = await getDbConnection()

        if (!connectiondb.success) {
            const responseData = {
                status: 500,
                message: `Error : ${connectiondb.error}`,
                data: []
            }

            return null;
        }
        
        let connection = connectiondb.data

        if (!connection) return null;

        const querycurrentdate = await connection.execute(
            `
            SELECT
                SYSDATE AS CURRENT_DATE
            FROM
                DUAL
            `, {}, { outFormat: 4002 })

        /* ... check return value from database ... */
        if (!querycurrentdate.rows || querycurrentdate.rows?.length === 0) return null

        /* ... use lib util for chang member key to lowerkey ... */
        const current_date_obj = obj_key_tolowercase(querycurrentdate.rows[0]) as Iquerycurrentdate

        if (!current_date_obj.current_date) return null;

        return current_date_obj.current_date

    } catch (e: any) {
        console.error(`ERROR getCurrentDateFromServer : ${e.message ?? 'No error message'}`)
        return null
    }
};