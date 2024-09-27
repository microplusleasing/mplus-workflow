import { returnResponse } from "@/lib/http";
import { sqldb } from "@/lib/sqldb";
import { NextResponse } from "next/server";

export const POST = async (request: Request): Promise<NextResponse> => {

    try {
        /* ... wait implement token ...*/
        const body = await request.json()
        const { detail_id } = body

        /* ... หารายการรูปภาพ/ไฟล์แนบ จากตาราง other_request_header_attach ... */
        /* เช็คว่ามีไฟล์แนบไหม */
        const attachfile = await sqldb.x_REQUEST_OTHER_DETAIL.findUnique({
           include: {
                X_REQUEST_OTHER_DETAIL_ATTACH: true
           },
            where: {
                DETAIL_ID: detail_id
            },
        })

        if (!attachfile) {
            returnResponse(500, 'ไม่พบการกำหนดค่าไฟล์แนบ', 500)
        }

        if (attachfile?.X_REQUEST_OTHER_DETAIL_ATTACH.length === 0) {
            returnResponse(500, 'ไม่มีรายการไฟล์แนบ', 200)
        }

        const attachmentsWithBase64 = attachfile?.X_REQUEST_OTHER_DETAIL_ATTACH.map(attachment => {
            // Convert VARBINARY (Buffer) to Base64 string
            const base64String = attachment.FILE_DATA ? Buffer.from(attachment.FILE_DATA).toString('base64') : null;
    
            return {
                filename: attachment.FILE_NAME,
                filetype: attachment.FILE_TYPE,
                base64: base64String,
            };
        });

        return NextResponse.json(attachfile?.X_REQUEST_OTHER_DETAIL_ATTACH, { status: 200 })
        // return NextResponse.json(attachmentsWithBase64, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 500 })
    }
}