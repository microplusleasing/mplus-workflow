// pages/api/create-request-header.ts
import { sqldb } from '@/lib/sqldb';
import { getSession } from '@/lib/session';
import { v4 as uuidv4 } from 'uuid';
import * as z from 'zod';
import { RequestHeaderSchema } from '@/schemas';
import { NextRequest, NextResponse } from 'next/server';

// API route handler
export const POST = async (req: NextRequest): Promise<NextResponse> => {
    try {
        // Get session
        const fd = req.formData
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'ไม่พบ session' }, { status: 401 });
        }

         // Parse the request body
         const body = await req.json();

        // Validate request body
        const validatedFields = RequestHeaderSchema.safeParse(body);
        if (!validatedFields.success) {
            return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้องสำหรับทำรายการ ' }, { status: 400 });
        }

        const { title_name_field, subject_id_field, request_detail_field, files_field } = validatedFields.data;

        // get stage_loa from X_SUBJECT_LOA
        
        const loa = await sqldb.x_SUBJECT_LOA.findUnique({where: {SUBJECT_ID: subject_id_field}});

        if (!loa) {
            return NextResponse.json({ error: 'ไม่พบข้อมูล LOA' }, { status: 404 });
        }


        // Variables for creating records
        const doc_id = uuidv4();
        const requester = session.userdata.username;
        const stage_loa = loa.LOA_COUNT;
        const loa_id = '10654007'; // Retrieve data from LOA (Oracle table)
        const detail_id = uuidv4();
        const request_detail = request_detail_field;
        const file_count_attached = files_field ? files_field.length : 0;

        // Wrap the database actions in a transaction
        const result = await sqldb.$transaction(async (transaction) => {
            const createdHeader = await transaction.x_REQUEST_OTHER_HEADER.create({
                data: {
                    DOC_ID: doc_id,
                    REQUESTER: requester,
                    TITLE_NAME: title_name_field,
                    SUBJECT_ID: subject_id_field,
                    STAGE_LOA: stage_loa,
                    LOA_ID: loa_id,
                },
            });

            const doc_no = createdHeader.DOC_NO;
            if (!doc_no) {
                throw new Error('Failed to create doc_no in X_REQUEST_OTHER_HEADER');
            }

            const createdDetail = await transaction.x_REQUEST_OTHER_DETAIL.create({
                data: {
                    DETAIL_ID: detail_id,
                    DOC_NO: doc_no,
                    DOC_ID: doc_id,
                    REQUEST_DETAIL: request_detail,
                    FILE_COUNT_ATTACHED: file_count_attached,
                },
            });

            return [createdHeader, createdDetail];
        });

        if (!result || !result[0] || !result[1]) {
            return NextResponse.json({ error: 'ไม่สามารถสร้างรายการคำขอได้' }, { status: 500 });
        }

        const [header, detail] = result;

        return NextResponse.json({ success: `Request created successfully (DOC_NO: ${header.DOC_NO})` }, { status: 200 });
    } catch (error: any) {

        console.error('Error:', error);
        return NextResponse.json({ error: `ERROR : ${error.message ?? 'No error message' }` }, { status: 500 });
    }
}
