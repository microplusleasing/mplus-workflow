// pages/api/create-request-header.ts
import { sqldb } from '@/lib/sqldb';
import { getSession } from '@/lib/session';
import { v4 as uuidv4 } from 'uuid';
import * as z from 'zod';
import { RequestHeaderSchema } from '@/schemas';
import {  NextResponse } from 'next/server'


// API route handler

/* ... createrequestheader ... */
export async function POST(req: any): Promise<NextResponse> {
    try {
        // Get session
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'ไม่พบ session' }, { status: 403 });
        }

        const formData = await req.formData()

        const title_name_field = formData.get('title_name_field') as string;
        const subject_id_field = formData.get('subject_id_field') as string;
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
        const validatedFields = RequestHeaderSchema.safeParse({
            title_name_field,
            subject_id_field,
            request_detail_field
        });

        if (!validatedFields.success) {
            return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้องสำหรับทำรายการ' }, { status: 400 });
        }

        // get stage_loa from X_SUBJECT_LOA

        const loa = await sqldb.x_SUBJECT_LOA.findUnique({ where: { SUBJECT_ID: subject_id_field } });

        if (!loa) {
            return NextResponse.json({ error: 'ไม่พบข้อมูล LOA' }, { status: 404 });
        }

        /* .... check x_SUBJECT_LOA is still active (require on 31/10/2024) .... */

        if (loa.IS_ACTIVE !== true) {
            return NextResponse.json({ error: `รายการหัวข้อคำขอไม่ได้ Active อยู่ ไม่สามารถสร้างคำขอนี้ได้`}, {status: 400})
        }

        /* ... check each stage is loa 0 or not ... */
        let is_loa: boolean = false
        const loaListStage1 = await sqldb.x_SUBJECT_LOA_LIST.findUnique({ where: { SUBJECT_ID_LOA_STAGE: { SUBJECT_ID: subject_id_field, LOA_STAGE: 1 } } });

        if (loaListStage1 && loaListStage1.LOA_ID) {
            is_loa = true
        }

        // Variables for creating records
        const doc_id = uuidv4();
        const requester = session.userdata.username;
        const stage_loa = loa.LOA_COUNT;


        const detail_id = uuidv4();
        const request_detail = request_detail_field;
        const file_count_attached = filesArray ? filesArray.length : 0;

        const comment_id = uuidv4();

        // Wrap the database actions in a transaction
        const result = await sqldb.$transaction(async (transaction) => {
            const createdHeader = await transaction.x_REQUEST_OTHER_HEADER.create({
                data: {
                    DOC_ID: doc_id,
                    REQUESTER: requester,
                    TITLE_NAME: title_name_field,
                    SUBJECT_ID: subject_id_field,
                    STAGE_LOA: stage_loa,
                    IS_LOA: is_loa,
                    IS_ACTIVE:  true
                },
            });

            const doc_no = createdHeader.DOC_NO;

            if (!doc_no) {
                throw new Error('Failed to create doc_no in X_REQUEST_OTHER_HEADER');
            }

            const createComment = await transaction.x_REQUEST_OTHER_DETAIL_COMMENT.create({
                data: {
                    COMMENT_ID: comment_id,
                    DETAIL_ID: detail_id,
                    DOC_NO: doc_no,
                    DOC_ID: doc_id,
                    STAGE_COMMENT: request_detail,
                    UPD_USER: requester
                },
            });

            const createdDetail = await transaction.x_REQUEST_OTHER_DETAIL.create({
                data: {
                    DETAIL_ID: detail_id,
                    COMMENT_ID: comment_id,
                    DOC_NO: doc_no,
                    DOC_ID: doc_id,
                    REQUEST_DETAIL: request_detail,
                    FILE_COUNT_ATTACHED: file_count_attached,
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

            return { createdHeader, createdDetail, createComment, createDetailAttachedFiles };
        });

        if (!result || !result.createdHeader || !result.createComment || !result.createdDetail) {
            return NextResponse.json({ error: 'ไม่สามารถสร้างรายการคำขอได้' }, { status: 500 });
        }

        const { createdHeader: header, createdDetail: detail, createComment: comment, createDetailAttachedFiles: attach } = result;

        return NextResponse.json({ success: `Request created successfully (DOC_NO: ${header.DOC_NO})` }, { status: 200 });
        // return NextResponse.json({ success: 'Request created successfully' }, { status: 200 });
    } catch (error: any) {

        console.error('Error:', error);
        return NextResponse.json({ error: `ERROR : ${error.message ?? 'No error message'}` }, { status: 500 });
    }

}
