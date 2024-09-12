import { jwtVerify } from "jose";

import { cookies } from "next/headers"


export interface IUserSession {
    userdata: Userdata
    expires: string
    iat: Date
    exp: Date
}

export interface Userdata {
    userid: string
    username: string
    fname: string
    lname: string
    full_name: string
    email: string
    radmin: any
    status: string
    user_branch: string
    expire_date: string
}


const key = new TextEncoder().encode(process.env.JWT_SECRET)

export async function decrypt(input: string): Promise<any> {

    try {
        const { payload } = await jwtVerify(input, key, {
            algorithms: ["HS256"],
        });
        return payload
    } catch (err: any) {
        
        if (err.name === 'JWTExpired') {
            try {

                const [header, payload, signature] = input.split('.');

                if (!payload) {
                    throw new Error('Invalid token format');
                }

                const decodedPayload = JSON.parse(Buffer.from(payload, 'base64').toString('utf-8'));
                return decodedPayload;
            } catch (decodeError) {
                console.error('Failed to decode expired JWT')
            }
        }
    }
}

export async function getSession(): Promise<IUserSession | null> {
    const session = cookies().get('session')?.value;
    if (!session) return null;
    return await decrypt(session) as IUserSession;
}