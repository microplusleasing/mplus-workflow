import { X_REQUEST_OTHER_DETAIL_COMMENT } from '@prisma/client';
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { v4 as uuidv4 } from 'uuid';
import { returnResponse } from "@/lib/http";
import { EditRequestDetailSchema } from "@/schemas";
import { sqldb } from "@/lib/sqldb";
import { getCurrentDateFromServer } from '@/lib/date-db';

export async function POST(req: any): Promise<NextResponse> {
    try {
        let session = await getSession()

        if (!session) {
            return returnResponse(401, 'Unauthorized', 401)
        }

        /* ... api สำหรับการ update ข้อมูลในตาราง x_REQUEST_OTHER_DETAIL, X_REQUEST_OTHER_DETAIL_ATTACH, X_REQUEST_OTHER_COMMENT ... */

        /* ... กำหนดตัวแปรที่จำเป็นในการ update ข้อมูล ... */
        let is_detail: boolean = false // ตัวแปรเพื่อเก็บค่าว่าเป็นการแก้ไข detail หรือไม่

        const formData = await req.formData()

        const comment_id_field = formData.get(`comment_id_field`) as string;
        const detail_id_field = formData.get(`detail_id_field`) as string;
        const is_file_edit = formData.get(`is_file_edit`) as string === 'true'
        const request_detail_field = formData.get(`request_detail_field`) as string;

        const filesArray: File[] = [];

        formData.forEach((value: FormDataEntryValue, key: string) => {
            if (value instanceof File) {
                filesArray.push(value);
            }
        });

        const validatedFields = EditRequestDetailSchema.safeParse({
            comment_id_field,
            detail_id_field,
            is_file_edit,
            request_detail_field,
        });

        if (!validatedFields.success) {
            return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้องสำหรับทำรายการ' }, { status: 500 });
        }

        /* .... select ข้อมูลจากตาราง x_REQUEST_OTHER_DETAIL และ x_REQUEST_OTHER_COMMENT โดยใช้ request_id_field ในการค้นหาข้อมูล .... */

        const comment = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findUnique({
            where: {
                COMMENT_ID: comment_id_field
            }, include: {
                X_REQUEST_OTHER_DETAIL: {
                    select: {
                        DETAIL_ID: true,
                        FILE_COUNT_ATTACHED: true,
                    }, where: {
                        DETAIL_ID: detail_id_field
                    }
                }
            }
        })
        /* ... เช็คเงื่อนไขดังต่อไปนี้ ถ้าไม่ตรงตามเงื่อนไขให้ return ค่า error ... */
        /* 1. ตรวจสอบว่า x_REQUEST_OTHER_COMMENT มีข้อมูลหรือไม่ */
        if (!comment) {
            return NextResponse.json({ error: 'ไม่พบข้อมูลที่ต้องการแก้ไข' }, { status: 404 });
        }

        /* 2. ตรวจสอบว่า detail_id_field ตรงกับ DETAIL_ID ในตาราง x_REQUEST_OTHER_COMMENT หรือไม่ */
        if (comment.COMMENT_ID !== comment_id_field) {
            return NextResponse.json({ error: 'ไม่พบรายการ comment ที่ต้องการแก้ไข' }, { status: 404 });
        }

        /* 3. ตรวจสอบว่า USERID ใน session ตรงกับ USERID ใน x_REQUEST_OTHER_DETAIL หรือไม่ */
        if (comment.UPD_USER !== session.userdata.username) {
            return NextResponse.json({ error: 'ไม่สามารถแก้ไขข้อมูลของผู้ใช้งานอื่นได้' }, { status: 500 });
        }
        /* 4. ตรวจสอบว่ารายการ COMMENT_ID ต้องเป็นตัวที่ล่าสุดเท่านั้น (STAGE_FLOW ของ รายการอื่นๆภายใต้ DOC_ID ต้องไม่มากว่าปัจจุบัน) */
        const stage_flow = comment.STAGE_FLOW || 0
        const recent_comment = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findFirst({
            where: {
                DOC_ID: comment.DOC_ID,
                UPD_USER: session.userdata.username
            },
            orderBy: [
                {
                    REWORK_ID: {
                        sort: 'desc',
                        nulls: 'last'
                    }
                },
                {
                    STAGE_FLOW: {
                        sort: 'desc',
                        nulls: 'last'
                    },
                }
            ]
        })

        console.log(`recent_comment: ${JSON.stringify(recent_comment)}`)
        console.log(`comment_id_field: ${comment_id_field}`)
        

        if (!recent_comment) {
            return NextResponse.json({ error: 'ไม่พบข้อมูล comment ล่าสุดภายใต้ username' }, { status: 404 });
        }
        if (recent_comment.COMMENT_ID !== comment_id_field) {
            return NextResponse.json({ error: 'ไม่สามารถแก้ไขข้อมูลรายการที่ไม่ใช่รายการล่าสุดได้' }, { status: 500 });
        }
        /* .... เช็คเงื่อนไขว่าเป็นการแก้ไข request comment หรือเปล่า .... */
        if (comment.X_REQUEST_OTHER_DETAIL && comment.X_REQUEST_OTHER_DETAIL.length > 0) {
            is_detail = true;
            if (comment.X_REQUEST_OTHER_DETAIL[0].DETAIL_ID !== detail_id_field) {
            return NextResponse.json({ error: 'ไม่พบรายการ detail ที่ต้องการแก้ไข' }, { status: 404 });
            }
        }

        /* ... stage update data ... */
        /* ... เงื่อนไขตาม variable (is_detail === true) เช็คเงื่อนไขต่อไปจาก is_file_edit 
        ถ้า is_file_edit === false ให้อัพเดทแค่ x_REQUEST_OTHER_COMMENT กับ x_REQUEST_OTHER_DETAIL 
        ถ้า is_file_edit === true ให้อัพเดท 3 schema (x_REQUEST_OTHER_COMMENT, x_REQUEST_OTHER_DETAIL, x_REQUEST_OTHER_ATTACH) 
        ในกรณีที่ is_detail === false ให้อีพเดทแค่ schema เดียว (x_REQUEST_OTHER_COMMENT)... */

        /* .... ดึงค่าเวลาจาก server .... */
        let current_date = await getCurrentDateFromServer()

        if (!current_date) {
            return NextResponse.json({ error: 'ไม่สามารถดึงข้อมูลเวลาจาก server ได้' }, { status: 500 });
        }
        const updateData = await sqldb.$transaction(async (transaction) => {
            let updatedComment = null;
            let updatedDetail = null;
            let updatedAttach = null;

            if (is_detail && comment.X_REQUEST_OTHER_DETAIL) {

                /* .... กำหนดค่าจำนวนไฟล์แนบปัจจุบัน (ใช้่ในกรณ๊ที่ is_detail === true) .... */
                let file_count = is_file_edit ? filesArray.length : comment.X_REQUEST_OTHER_DETAIL[0].FILE_COUNT_ATTACHED || null

                // Update x_REQUEST_OTHER_DETAIL
                updatedDetail = await transaction.x_REQUEST_OTHER_DETAIL.update({
                    where: { DETAIL_ID: detail_id_field },
                    data: {
                        REQUEST_DETAIL: request_detail_field,
                        FILE_COUNT_ATTACHED: file_count,
                    },
                });

                if (is_file_edit) {
                    // Update x_REQUEST_OTHER_COMMENT and x_REQUEST_OTHER_ATTACH
                    updatedComment = await transaction.x_REQUEST_OTHER_DETAIL_COMMENT.update({
                        where: { COMMENT_ID: comment_id_field },
                        data: {
                            STAGE_COMMENT: request_detail_field,
                            UPDATED_TIME: current_date,
                        },
                    });

                    /* .... ในส่วนของการ update x_REQUEST_OTHER_DETAIL_ATTACH ให้ทำการลบข้อมูลเดิมทั้งหมดก่อนแล้วค่อย insert ข้อมูลใหม่ (ภายใต้ DETAIL_ID) .... */
                    await transaction.x_REQUEST_OTHER_DETAIL_ATTACH.deleteMany({
                        where: {
                            DETAIL_ID: detail_id_field
                        }
                    })
                    /* .... ทำการเช็คสถานะการลบก่อนได้ถ้าต้องการ (optional) ... */
                    if (filesArray.length > 0) {
                        const fileDataArray = await Promise.all(
                            filesArray.map(async (file, i) => {
                                const fileData = await file.arrayBuffer();
                                return {
                                    FILE_ID: uuidv4(),
                                    FILE_NO: i + 1,
                                    DETAIL_ID: detail_id_field,
                                    FILE_NAME: file.name,
                                    FILE_DATA: Buffer.from(fileData),
                                    FILE_TYPE: file.type,
                                    UPD_USER: session.userdata.username,
                                };
                            })
                        );

                        // Use createMany to insert multiple files
                        updatedAttach = await transaction.x_REQUEST_OTHER_DETAIL_ATTACH.createMany({
                            data: fileDataArray,
                        });
                    }
                }

                // Update only x_REQUEST_OTHER_COMMENT
                updatedComment = await transaction.x_REQUEST_OTHER_DETAIL_COMMENT.update({
                    where: { COMMENT_ID: comment_id_field },
                    data: {
                        STAGE_COMMENT: request_detail_field,
                        UPDATED_TIME: current_date,
                    },
                });

            } else {
                // When is_detail is false, update only x_REQUEST_OTHER_COMMENT
                updatedComment = await transaction.x_REQUEST_OTHER_DETAIL_COMMENT.update({
                    where: { COMMENT_ID: comment_id_field },
                    data: {
                        STAGE_COMMENT: request_detail_field,
                        UPDATED_TIME: current_date
                    },
                });
            }

            return {
                updatedComment,
                updatedDetail,
                updatedAttach,
            };
        });

        if (!updateData) {
            return NextResponse.json({ error: 'ไม่สามารถแก้ไขข้อมูลได้' }, { status: 500 });
        }

        /*.... เช็คค่าที่ได้จากการ update ข้อมูล .... */
        if (is_detail) {
            if (is_file_edit) {

                if (filesArray.length > 0) {
                    if (!updateData.updatedComment || !updateData.updatedDetail || !updateData.updatedAttach) {
                        return NextResponse.json({ error: 'ข้อมูลอัพเดทไม่ตรงกับเงื่อนไขรายการ' }, { status: 500 });
                    }
                } else {
                    if (!updateData.updatedComment || !updateData.updatedDetail) {
                        return NextResponse.json({ error: 'ข้อมูลอัพเดทไม่ตรงกับเงื่อนไขรายการ' }, { status: 500 });
                    }
                }
            } else {
                if (!updateData.updatedComment || !updateData.updatedDetail) {
                    return NextResponse.json({ error: 'ข้อมูลอัพเดทไม่ตรงกับเงื่อนไขรายการ' }, { status: 500 });
                }
            }
        } else {
            if (!updateData.updatedComment) {
                return NextResponse.json({ error: 'ข้อมูลอัพเดทไม่ตรงกับเงื่อนไขรายการ' }, { status: 500 });
            }
        }

        return NextResponse.json({ success: 'อัพเดทรายการแก้ไขสำเร็จ ✅' }, { status: 200 });

    } catch (e: any) {
        return NextResponse.json({ error: `Error : ${e.message ?? 'No error message'}` }, { status: 500 });
    }
}