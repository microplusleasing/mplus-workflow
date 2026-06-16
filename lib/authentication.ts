"use server";

import * as z from "zod"
import { SignJWT } from "jose"
import { cookies } from "next/headers"

import { LoginSchema } from "@/schemas";
import { getDbConnection } from "./db";
import { obj_key_tolowercase } from "@/util/apiutility";
import { IUserdataquery, IDayexpirequery } from "@/interfaces/apis/workflow/loginuser/i-res-loginuser";
import { IQueryuserfromtoken } from "@/interfaces/authentication/i-authentication";

const key = new TextEncoder().encode(process.env.JWT_SECRET)

export async function encrypt(payload: any) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(key);
}

export async function login(values: z.infer<typeof LoginSchema>) {
    const validatedFields = LoginSchema.safeParse(values);

    if (!validatedFields.success) return { error: "Invalid Field" };

    const { username, password } = validatedFields.data;

    let connectiondb = await getDbConnection();

    if (!connectiondb.success) return { error: `Can't connect database : ${connectiondb.error}` }

    let connection = connectiondb.data

    /* ... check users .... */

    const userexistquery = await connection.execute(
        `
        SELECT
            A.USERID,
            A.USERNAME,
            (B.EMP_NAME) as FNAME,
            (B.EMP_LNAME) as LNAME,
            B.EMP_NAME||' '||B.EMP_LNAME AS FULL_NAME,
            b.EMAIL,
            A.RADMIN,
            A.STATUS,
            A.USERBRANCH AS USER_BRANCH,
            TO_CHAR (A.DATE_CHPWS, 'DD/MM/YYYY') AS EXPIRE_DATE
        FROM
            BTW.USERS A,
            BTW.EMP B
        WHERE
            A.USERNAME = :username
            AND A.USERID = B.EMP_ID
            AND A.activate = 'T'
        `, { username }, { outFormat: 4002 })

    if (!userexistquery.rows || userexistquery.rows?.length !== 1) return { error: "ไม่พบชื่อผู้ใช้งานในระบบ" }

    const userquery = await connection.execute(
        `
        SELECT
                A.USERID,
                A.USERNAME,
                (B.EMP_NAME) as FNAME,
                (B.EMP_LNAME) as LNAME,
                B.EMP_NAME||' '||B.EMP_LNAME AS FULL_NAME,
                b.EMAIL,
                A.RADMIN,
                A.STATUS,
                A.USERBRANCH AS USER_BRANCH,
                TO_CHAR (A.DATE_CHPWS, 'DD/MM/YYYY') AS EXPIRE_DATE
            FROM
                BTW.USERS A,
                BTW.EMP B
            WHERE
                A.USERNAME = :username
                AND A.password = BTW.TOOLKIT.ENCRYPT (:password)
                AND A.USERID = B.EMP_ID
                AND A.activate = 'T'
        `, { username, password }, { outFormat: 4002 })

    // create variable that clone form userquery but not binding password 

    if (userquery.rows?.length !== 1) return { error: "รหัสผ่านไม่ถูกต้อง" }

    const userdata = obj_key_tolowercase(userquery.rows[0]) as IUserdataquery

    /* ... check password expire date (10/09/2024) ... */
    const dayexpirequery = await connection.execute(
        `
        SELECT 
            DETAIL 
        FROM 
            BTW.X_CPS_INIT
        WHERE 
            HEADER = 'DAY_CHANGE_PWS'
        `, {}, { outFormat: 4002 })

    if (!dayexpirequery.rows || dayexpirequery.rows.length === 0) return { error: "ไม่พบการกำหนดค่าวันหมดอายุของระบบ, ไม่สามารถเข้าใช้งานได้" }

    const dayexpire = obj_key_tolowercase(dayexpirequery.rows[0]) as IDayexpirequery

    if (!dayexpire.detail) return { error: "ไม่พบการกำหนดค่า expire duration ในระบบ" }

    const expireDate = new Date(userdata.expire_date)
    expireDate.setDate(expireDate.getDate() + dayexpire.detail)
    if (new Date() >= expireDate) return { error: "Password has expired" }


    try {
        // create the session 
        const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const session = await encrypt({ userdata, expires })

        cookies().set('session', session, { expires, httpOnly: true });

        return { success: "Login Success!" }
    } catch {
        return { error: "Fail to create and set session!" }
    }



}

export async function logout() {
    cookies().set('session', '', { expires: new Date(0) });
    // cookies().set('session', '', {
    //     expires: new Date(0),
    //     path: '/',
    // })
}



export async function setSessionWithToken(token: string): Promise<boolean> {

    console.log(`this is token : ${token}`)
    try {
        let connectiondb = await getDbConnection();

        if (!connectiondb.success) return false;

        let connection = connectiondb.data

        const queryuserfromtoken = await connection.execute(
            `
            SELECT
                VALUE_1
            FROM
                BTW.TOKEN
            WHERE
                TOKEN_ID = :token 
            `, {
            token: token
        }, { outFormat: 4002 })

        if (!queryuserfromtoken.rows || queryuserfromtoken.rows?.length === 0) return false;

        const queryuserfrormtokenType = obj_key_tolowercase(queryuserfromtoken.rows[0]) as IQueryuserfromtoken

        const username = queryuserfrormtokenType.value_1

        const userquery = await connection.execute(
            `
            SELECT
                    A.USERID,
                    A.USERNAME,
                    (B.EMP_NAME) as FNAME,
                    (B.EMP_LNAME) as LNAME,
                    B.EMP_NAME||' '||B.EMP_LNAME AS FULL_NAME,
                    b.EMAIL,
                    A.RADMIN,
                    A.STATUS,
                    TO_CHAR (A.DATE_CHPWS, 'DD/MM/YYYY') AS EXPIRE_DATE
                FROM
                    BTW.USERS A,
                    BTW.EMP B
                WHERE
                    A.USERNAME = :username
                    AND A.USERID = B.EMP_ID
                    AND A.activate = 'T'
            `, { username }, { outFormat: 4002 })

        if (!userquery.rows || userquery.rows?.length !== 1) return false;

        /* ... delete token from database ... */
        await connection.execute(
            `
            DELETE FROM BTW.TOKEN
            WHERE
                TOKEN_ID = :token
            `, {
            token: token
        }, { autoCommit: true })


        const userdata = obj_key_tolowercase(userquery.rows[0]) as IUserdataquery

        const expires = new Date(Date.now() + 3600 * 1000)
        const session = await encrypt({ userdata, expires })

        cookies().set('session', session, { expires, httpOnly: true })
        // cookies().set('session', session, {
        //     expires,
        //     httpOnly: true,
        //     secure: true,          // 🔥 REQUIRED on HTTPS
        //     sameSite: 'lax',       // 🔥 SAFE default
        //     path: '/',             // good practice
        // })

        return true;

    } catch (e) {
        console.error(e)
        return false;
    }
}
