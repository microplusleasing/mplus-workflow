import * as z from "zod"

export const LoginSchema = z.object({
    username: z.string().min(2,
        {
            message: "Username must be at least 2 characters."
        }),
    password: z.string().min(1, {
        message: "Password is required"
    })
})

export const RequestHeaderSchema = z.object({
    // หัวข้อของ request
    title_name_field: z.string().trim().min(1, {
        message: "กรุณากรอกหัวข้อของ request"
    }).max(100, {
        message: "กรุณากรอกข้อมูลไม่เกิน 100 ตัวอักษร"
    }),
    // id ของ subject
    subject_id_field: z.string().trim().min(1, { message: "เลือกประเภทคำขอที่ต้องการ" }),
    // รายละเอียดของ request
    request_detail_field: z.string().trim().min(1, {
        message: "กรุณากรอกความคิดเห็นของคำขอ"
    }).max(4000, {
        message: "กรุณากรอกข้อมูลไม่เกิน 4000 ตัวอักษร"
    }),
    // ไฟล์แนบ
    files_field: z.array(
        z.object({
            fileName: z.string().min(1, { message: "File name is required" }),
            fileType: z.string().refine((type) => {
                const allowedTypes = ["doc", "excel", "jpeg", "jpg", "png", "bmp", "tiff", "pdf"];
                return allowedTypes.some((allowedType) => type.includes(allowedType));
            }, { message: "ไม่รองรับประเภทไฟล์" }),
            fileSize: z.number().positive({ message: "File size must be a positive number" })
                .max(5 * 1024 * 1024, { message: "ขนาดไฟล์ใหญ่เกิน 5MB" }),
            fileContent: z.instanceof(Blob, { message: "File content must be a Blob" })
        })
    ).optional()
})

export const EditRequestDetailSchema = z.object({
    // comment id ของ request
    comment_id_field: z.string().trim().min(1, { message: "Comment ID is required" }),
    // id ของ request
    detail_id_field: z.string().trim().optional(),
    // รายละเอียดของ request
    request_detail_field: z.string().trim().min(1, {
        message: "กรุณากรอกความคิดเห็นของคำขอ"
    }).max(4000, {
        message: "กรุณากรอกข้อมูลไม่เกิน 4000 ตัวอักษร"
    }),
    is_file_edit: z.boolean(),
    // ไฟล์แนบ
    files_field: z.array(
        z.object({
            fileName: z.string().min(1, { message: "File name is required" }),
            fileType: z.string().refine((type) => {
                const allowedTypes = ["doc", "excel", "jpeg", "jpg", "png", "bmp", "tiff", "pdf"];
                return allowedTypes.some((allowedType) => type.includes(allowedType));
            }, { message: "ไม่รองรับประเภทไฟล์" }),
            fileSize: z.number().positive({ message: "File size must be a positive number" })
                .max(5 * 1024 * 1024, { message: "ขนาดไฟล์ใหญ่เกิน 5MB" }),
            fileContent: z.instanceof(Blob, { message: "File content must be a Blob" })
        })
    ).optional()
})

export const CommentRequestOtherCommentSchema = z.object({
    comment: z.string().trim().min(1, {
        message: "กรุณากรอกข้อความ"
    }),
    doc_id: z.string().trim().min(1, {
        message: "doc_id is required"
    }),
    doc_no: z.string().trim().min(1, {
        message: "doc_no is required"
    })
})

export const RecreateRequestOtherSchema = z.object({
    request_detail_field: z.string().trim().min(1, {
        message: "กรุณากรอกความคิดเห็นของคำขอ"
    }).max(4000, {
        message: "กรุณากรอกข้อมูลไม่เกิน 4000 ตัวอักษร"
    }),
    doc_id_field: z.string().trim().min(1, {
        message: "doc_id is required"
    }),
    doc_no_field: z.string().trim().min(1, {
        message: "doc_no is required"
    }),
    files_field: z.array(
        z.object({
            fileName: z.string().min(1, { message: "File name is required" }),
            fileType: z.string().refine((type) => {
                const allowedTypes = ["doc", "excel", "jpeg", "jpg", "png", "bmp", "tiff", "pdf"];
                return allowedTypes.some((allowedType) => type.includes(allowedType));
            }, { message: "ไม่รองรับประเภทไฟล์" }),
            fileSize: z.number().positive({ message: "File size must be a positive number" })
                .max(5 * 1024 * 1024, { message: "ขนาดไฟล์ใหญ่เกิน 5MB" }),
            fileContent: z.instanceof(Blob, { message: "File content must be a Blob" })
        })
    ).optional()
})

/* .... Loa .... */
export const CreateLoaSubjectSchema = z.object({
    is_line_oa_field: z.boolean(),
    subject_name_field: z.string().trim().min(1, {
        message: `กรุณากรอกชื่อของหัวข้อคำขอ`
    }).max(200, {
        message: `ชื่อหัวข้อคำขอยาวเกินไป`
    }),
    subject_loa_list_field: z.array(
        z.object({
            loa_stage_field: z.number().min(1, {
                message: `กรุณาระบุ STAGE_LOA ภายใต้ STAGE_LOA_LIST`
            }),
            loa_id_field: z.string().trim().max(10, {
                message: `username ของผู้ทำรายการใน STAGE_LOA_LIST ยากเกินกำหนด  (max 10 length)`
            })
        })
    ).min(1, { message: 'ต้องการผู้อนุมัติขั้นต่ำ 1 คน' })
        .refine((list) => {
            // Count how many items have loa_id_field as empty string
            const emptyLoaIdCount = list.filter(item => item.loa_id_field === '').length;
            // Ensure only one item can have empty loa_id_field
            return emptyLoaIdCount <= 1;
        }, {
            message: 'ไม่สามารถมีรายการที่ loa_id_field เป็นค่าว่างมากกว่า 1 รายการ',
            path: ['subject_loa_list_field'], // Optional, to target the specific field for error reporting
        })

})

export const UpdateLoaSubjectSchema = z.object({
    is_line_oa: z.boolean(),
    subject_id_field: z.string().trim().min(1, {
        message: `กรูณาระบุ SUBJECT_ID`
    }),
    subject_loa_list_field: z.array(
        z.object({
            subject_id: z.string().trim().min(1, {
                message: `กรุณาระบุ subject_id ภายใต้ STAGE_LOA_LIST`
            }).max(3, {
                message: `ไอดีของ subject_id ยาวเกินกำหนด (3 characters)`
            }),
            loa_stage_field: z.number().min(1, {
                message: `กรุณาระบุ STAGE_LOA ภายใต้ STAGE_LOA_LIST`
            }),
            loa_id_field: z.string().trim().max(10, {
                message: `username ของผู้ทำรายการใน STAGE_LOA_LIST ยาวเกินกำหนด  (max 10 length)`,
            }),
        })
    ).min(1, { message: 'ต้องการผู้อนุมัติขั้นต่ำ 1 คน' })
        .refine((list) => {
            // Count how many items have loa_id_field as empty string
            const emptyLoaIdCount = list.filter(item => item.loa_id_field === '').length;
            // Ensure only one item can have empty loa_id_field
            return emptyLoaIdCount <= 1;
        }, {
            message: 'ไม่สามารถมีรายการที่ loa_id_field เป็นค่าว่างมากกว่า 1 รายการ',
            path: ['subject_loa_list_field'], // Optional, to target the specific field for error reporting
        })

})

export const InsertLoaSubjectSchema = z.object({
    /* ... ไม่มีการแสดง message ในหน้า client ไว้เป็นแค่ condition ในการเช็ค form เฉยๆ .... */
    is_valid: z.boolean().refine((val) => val === true, {
        message: 'Username invalid',
    }),
    loa_id_field: z.string().trim().min(1, {
        message: `กรุณาระบุ Username LOA`
    }),
    full_name_field: z.string().optional(),
    first_name_field: z.string().optional(),
    last_name_field: z.string().optional(),
    email_field: z.string().optional()
})

export const SearchRequestHistorySchema = z.object({
    create_date_field: z
        .union([z.date(), z.string()])
        .optional()
        .transform((val) => {
            if (!val) return undefined
            return val instanceof Date ? val : new Date(val)
        }),
    request_type_list_field: z
        .string()
        .trim()
        .max(3, { message: 'Request type must be at most 3 characters' })
        .optional()
        .or(z.literal(''))
        .transform((val) => (val === '' ? undefined : val)),
    request_no_field: z
        .string()
        .max(20, { message: 'Request no must not exceed 20 characters' })
        .nullable()
        .optional()
        .or(z.literal(''))
        .transform((val) => (val === '' ? undefined : val)),
})