// app/api/.../create-request-header/route.ts
import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { v4 as uuidv4 } from "uuid";
import { RequestHeaderSchema } from "@/schemas";
import { NextRequest, NextResponse } from "next/server";

// Server-side attachment limits (client-side validation can be bypassed)
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const MAX_TOTAL_SIZE_BYTES = 30 * 1024 * 1024; // 30 MB in total
const MAX_FILE_COUNT = 10;

/* ... createrequestheader ... */
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    // Get session
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "ไม่พบ session" }, { status: 403 });
    }

    const formData = await req.formData();

    const title_name_field = formData.get("title_name_field") as string;
    const subject_id_field = formData.get("subject_id_field") as string;
    const request_detail_field = formData.get("request_detail_field") as string;

    // Collect uploaded files
    const filesArray: File[] = [];
    formData.forEach((value: FormDataEntryValue) => {
      if (value instanceof File) {
        filesArray.push(value);
      }
    });

    // Validate request body
    const validatedFields = RequestHeaderSchema.safeParse({
      title_name_field,
      subject_id_field,
      request_detail_field,
    });

    if (!validatedFields.success) {
      return NextResponse.json(
        { error: "ข้อมูลไม่ถูกต้องสำหรับทำรายการ" },
        { status: 400 },
      );
    }

    // Validate attachments on the server
    if (filesArray.length > MAX_FILE_COUNT) {
      return NextResponse.json(
        { error: `แนบไฟล์ได้สูงสุด ${MAX_FILE_COUNT} ไฟล์` },
        { status: 400 },
      );
    }

    const totalSize = filesArray.reduce((sum, f) => sum + f.size, 0);
    if (
      filesArray.some((f) => f.size > MAX_FILE_SIZE_BYTES) ||
      totalSize > MAX_TOTAL_SIZE_BYTES
    ) {
      return NextResponse.json(
        { error: "ขนาดไฟล์แนบเกินกำหนด" },
        { status: 400 },
      );
    }

    // get stage_loa from X_SUBJECT_LOA
    const loa = await sqldb.x_SUBJECT_LOA.findUnique({
      where: { SUBJECT_ID: subject_id_field },
    });

    if (!loa) {
      return NextResponse.json({ error: "ไม่พบข้อมูล LOA" }, { status: 404 });
    }

    /* .... check x_SUBJECT_LOA is still active (require on 31/10/2024) .... */
    if (loa.IS_ACTIVE !== true) {
      return NextResponse.json(
        {
          error: `รายการหัวข้อคำขอไม่ได้ Active อยู่ ไม่สามารถสร้างคำขอนี้ได้`,
        },
        { status: 400 },
      );
    }

    /* ... check each stage is loa 0 or not ... */
    let is_loa: boolean = false;
    const loaListStage1 = await sqldb.x_SUBJECT_LOA_LIST.findUnique({
      where: {
        SUBJECT_ID_LOA_STAGE: { SUBJECT_ID: subject_id_field, LOA_STAGE: 1 },
      },
    });

    if (loaListStage1 && loaListStage1.LOA_ID) {
      is_loa = true;
    }

    // Variables for creating records
    const doc_id = uuidv4();
    const requester = session.userdata.username;
    const stage_loa = loa.LOA_COUNT;

    const detail_id = uuidv4();
    const request_detail = request_detail_field;
    const file_count_attached = filesArray.length;

    const comment_id = uuidv4();

    // Read files BEFORE the transaction so file I/O time is not counted
    // against the transaction timeout
    const attachData = await Promise.all(
      filesArray.map(async (file, i) => ({
        FILE_ID: uuidv4(),
        FILE_NO: i + 1,
        DETAIL_ID: detail_id,
        FILE_NAME: file.name,
        FILE_TYPE: file.type,
        FILE_DATA: Buffer.from(await file.arrayBuffer()),
        UPD_USER: requester,
      })),
    );

    // Transaction contains DB writes only
    const result = await sqldb.$transaction(
      async (transaction) => {
        const createdHeader = await transaction.x_REQUEST_OTHER_HEADER.create({
          data: {
            DOC_ID: doc_id,
            REQUESTER: requester,
            TITLE_NAME: title_name_field,
            SUBJECT_ID: subject_id_field,
            STAGE_LOA: stage_loa,
            IS_LOA: is_loa,
            IS_ACTIVE: true,
          },
        });

        const doc_no = createdHeader.DOC_NO;

        if (!doc_no) {
          throw new Error("Failed to create doc_no in X_REQUEST_OTHER_HEADER");
        }

        const createComment =
          await transaction.x_REQUEST_OTHER_DETAIL_COMMENT.create({
            data: {
              COMMENT_ID: comment_id,
              DETAIL_ID: detail_id,
              DOC_NO: doc_no,
              DOC_ID: doc_id,
              STAGE_COMMENT: request_detail,
              UPD_USER: requester,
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

        // Sequential inserts: an interactive transaction uses a single
        // connection, so Promise.all gives no speed benefit here
        for (const attach of attachData) {
          await transaction.x_REQUEST_OTHER_DETAIL_ATTACH.create({
            data: attach,
          });
        }

        return { createdHeader, createdDetail, createComment };
      },
      {
        maxWait: 10000, // max time to wait for a connection from the pool
        timeout: 30000, // max time the transaction may run
      },
    );

    if (
      !result ||
      !result.createdHeader ||
      !result.createComment ||
      !result.createdDetail
    ) {
      return NextResponse.json(
        { error: "ไม่สามารถสร้างรายการคำขอได้" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: `Request created successfully (DOC_NO: ${result.createdHeader.DOC_NO})`,
      },
      { status: 200 },
    );
  } catch (error: any) {
    // Keep full details in the server log only
    console.error("Error creating request header:", error);

    // Prisma transaction timeout / pool timeout
    if (error?.code === "P2028" || error?.code === "P2024") {
      return NextResponse.json(
        {
          error:
            "ระบบตอบสนองช้า กรุณาตรวจสอบรายการคำขอก่อนสร้างใหม่ หรือลองอีกครั้งภายหลัง",
        },
        { status: 504 },
      );
    }

    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการสร้างคำขอ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 },
    );
  }
}
