import { X_SUBJECT_LOA_LIST } from '@prisma/client';
import { X_SUBJECT_LOA } from '@prisma/client';
import { NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { sqldb } from "@/lib/sqldb"
import { IReqcheckinsertloabyusername } from "@/interfaces/apis/loa-setting/checkinsertloabyusername/i-req-checkinsertloabyusername"
import { maporacleuser } from "@/lib/oracle-mapping"

export const POST = async (req: Request): Promise<NextResponse> => {

    try {

        const session = await getSession()

        if (!session) {
            const responseData = {
                insert_valid: false,
                message: `Unauthorized`
            }
            return NextResponse.json(responseData, { status: 403 })
        }

        const body: IReqcheckinsertloabyusername = await req.json()
        const { loa_id, subject_id } = body

        if (!loa_id) {
            const responseData = {
                insert_valid: false,
                message: `ไม่พบ loa_id parameter.`
            }

            return NextResponse.json(responseData, { status: 400 })
        }
        if (!subject_id) {
            const responseData = {
                insert_valid: false,
                message: `ไม่พบ subject_id parameter.`
            }

            return NextResponse.json(responseData, { status: 400 })
        }

        /* ... check username contain in system ... */
        const usernamecheck = { loa_id }

        let full_name: string = ''
        let first_name: string = ''
        let last_name: string = ''
        let email: string = ''

        if (typeof usernamecheck !== 'object' || Array.isArray(usernamecheck)) {
            const responseData = {
                insert_valid: false,
                message: `รูปแบบข้อมิลผิด ไม่สามารถตรวจ LOA_ID ในระบบได้`
            }

            return NextResponse.json(responseData, { status: 400 })
        }

        if (typeof usernamecheck === 'object') {
            const loaismaporacleuser = await maporacleuser(usernamecheck, "loa_id")
            if (!Array.isArray(loaismaporacleuser)) {
                /* ...  ตรวจสอบว่า username มีค่าในระบบ ... */
                if (
                    !loaismaporacleuser.oracle_user.first_name ||
                    !loaismaporacleuser.oracle_user.last_name ||
                    !loaismaporacleuser.oracle_user.email
                ) {
                    let messageError: string = ''

                    /* ... if first_name , last_name , email is null assume is not username contain in oracledatabase ... */
                    if (!loaismaporacleuser.oracle_user.first_name && !loaismaporacleuser.oracle_user.last_name && !loaismaporacleuser.oracle_user.email) {
                        messageError += `ไม่พบ username ${loa_id} ในระบบ`
                    } else {
                        /* ... build error message in case of data of username missing (first_name, last_name, email) ... */
                        for (const [key, value] of Object.entries(loaismaporacleuser.oracle_user)) {
                            if (key !== 'full_name' && !messageError) {
                                if (!value) {
                                    messageError += `ไม่พบค่า ${key} ภายใต้ ${loa_id}.`
                                }
                            }
                        }
                    }
                    const responseData = {
                        insert_valid: false,
                        message: messageError ?? `การตรวจสอบเงื่อนไข username ไม่ผ่าน (No error message)`
                    }
                    return NextResponse.json(responseData, { status: 400 })
                }

                /* ... set temp maporacle user ... */
                full_name = loaismaporacleuser.oracle_user.full_name
                first_name = loaismaporacleuser.oracle_user.first_name
                last_name = loaismaporacleuser.oracle_user.last_name
                email = loaismaporacleuser.oracle_user.email

            } else {
                const responseData = {
                    insert_valid: false,
                    message: `รูปแบบข้อมิลผิด ไม่สามารถตรวจ LOA_ID ในระบบได้ (maporacleuser return with array)`
                }

                return NextResponse.json(responseData, { status: 400 })
            }
        }
        const loa = await sqldb.x_SUBJECT_LOA.findUnique({
            where: {
                SUBJECT_ID: subject_id
            }
        })

        if (!loa) {
            const responseData = {
                insert_valid: false,
                message: `ไม่พบรายการ LOA (ID : ${loa_id})`
            }

            return NextResponse.json(responseData, { status: 400 })
        }

        const loalist = await sqldb.x_SUBJECT_LOA_LIST.findMany({
            where: {
                SUBJECT_ID: subject_id
            }
        })
        if (!loalist) {
            const responseData = {
                insert_valid: false,
                message: `ไม่พบสมาชิกภายใต้ SUBJECT_ID ${subject_id}`
            }

            return NextResponse.json(responseData, { status: 400 })
        }

        const checkdubloa = loalist.some((loamember) => loamember.LOA_ID == loa_id)

        if (checkdubloa) {
            const responseData = {
                insert_valid: false,
                message: `username นี้เป็นสมาชิกภายใต้คำขอนี้อยู่แล้ว`
            }
            return NextResponse.json(responseData, { status: 400 })
        }
        /* ... finish  ... */
        const responseData = {
            insert_valid: true,
            message: `username ของ LOA ผ่านเงื่อนไข`,
            data: {
                loa_id: loa_id,
                full_name: full_name,
                first_name: first_name,
                last_name: last_name,
                email: email
            }
        }

        return NextResponse.json(responseData, { status: 200 })
        /* ... End ... */
    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `ERROR : ${e.message ?? 'No error message'}`,
        }
        return NextResponse.json(responseData, { status: 200 })
    }
}