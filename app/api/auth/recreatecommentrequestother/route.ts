// pages/api/create-request-header.ts
import { sqldb } from '@/lib/sqldb';
import { getSession } from '@/lib/session';
import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server'
import { RecreateRequestOtherSchema } from '@/schemas';


// API route handler
export async function POST(req: Request): Promise<NextResponse> {
    try {
        // Get session
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'ไม่พบ session' }, { status: 401 });
        }

        const formData = await req.formData()

        const doc_no_field = formData.get('doc_no_field') as string;
        const doc_id_field = formData.get('doc_id_field') as string;
        const request_detail_field = formData.get('request_detail_field') as string;

        // Initialize an array to hold files
        const filesArray: File[] = [];

        // Iterate over formData entries
        formData.forEach((value: FormDataEntryValue, key: string) => {
            if (value instanceof File) {
                console.log(`File received for key ${key}:`, value);
                // Add the file to the array
                filesArray.push(value);
            } else {
                console.log(`Non-file value for key ${key}:`, value);
            }
        });

        // Validate request body
        const validatedFields = RecreateRequestOtherSchema.safeParse({
            doc_no_field,
            doc_id_field,
            request_detail_field
        });

        console.log(validatedFields.error)
        if (!validatedFields.success) {
            return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้องสำหรับทำรายการ' }, { status: 400 });
        }

        /* ... get current rework_id from x_request_other_header ... */
        const header = await sqldb.x_REQUEST_OTHER_HEADER.findFirst({
            where: {
                DOC_ID: doc_id_field
            }
        });

        if (!header) {
            return NextResponse.json({ error: 'ไม่พบรายการ DOC_ID ตามคำขอ' }, { status: 404 });
        }

        const rework_id = header.REWORK_ID;

        if (!rework_id) {
            return NextResponse.json({ error: 'ไม่พบ rework_id ภายใต้คำขอ' }, { status: 404 });
        }

        // Variables for creating records
        const requester = session.userdata.username;

        const detail_id = uuidv4();
        const request_detail = request_detail_field;
        const file_count_attached = filesArray ? filesArray.length : 0;

        const comment_id = uuidv4();

        // Wrap the database actions in a transaction
        const result = await sqldb.$transaction(async (transaction) => {

            const createComment = await transaction.x_REQUEST_OTHER_DETAIL_COMMENT.create({
                data: {
                    COMMENT_ID: comment_id,
                    DETAIL_ID: detail_id,
                    DOC_NO: doc_no_field,
                    DOC_ID: doc_id_field,
                    STAGE_COMMENT: request_detail,
                    UPD_USER: requester,
                    REWORK_FLOW: 0,
                    REWORK_ID: rework_id,
                },
            });

            const createdDetail = await transaction.x_REQUEST_OTHER_DETAIL.create({
                data: {
                    DETAIL_ID: detail_id,
                    COMMENT_ID: comment_id,
                    DOC_NO: doc_no_field,
                    DOC_ID: doc_id_field,
                    REQUEST_DETAIL: request_detail,
                    FILE_COUNT_ATTACHED: file_count_attached,
                    REWORK_ID: rework_id,
                },
            });

            const createDetailAttachedFiles = filesArray.map(async (file: File, i) => {
                const file_id = uuidv4();
                const file_name = file.name;
                const file_type = file.type;
                const file_arrayBuffer = await file.arrayBuffer();

                // Convert the ArrayBuffer to a Buffer for storing in the database
                const file_data = Buffer.from(file_arrayBuffer);

                return await transaction.x_REQUEST_OTHER_DETAIL_ATTACH.create({
                    data: {
                        FILE_ID: file_id,
                        FILE_NO: i + 1,
                        DETAIL_ID: detail_id,
                        FILE_NAME: file_name,
                        FILE_DATA: file_data,
                        FILE_TYPE: file_type,
                        UPD_USER: requester,
                    },
                });
            });

            await Promise.all(createDetailAttachedFiles);

            return { createdDetail, createComment, createDetailAttachedFiles };
        });

        if (!result || !result.createComment || !result.createdDetail) {
            return NextResponse.json({ error: 'ไม่สามารถสร้างรายการคำขอได้' }, { status: 500 });
        }

        const { createdDetail: detail, createComment: comment, createDetailAttachedFiles: attach } = result;

        return NextResponse.json({ success: `เพื่ม comment สำเร็จ ! ✅` }, { status: 200 });
        
    } catch (error: any) {

        console.error('Error:', error);
        const responseData = {
            status: 500,
            message: `ERROR : ${error.message ?? 'No error message'}`,
            data: []
        }
        return NextResponse.json(responseData, { status: 500 });
    }

}
