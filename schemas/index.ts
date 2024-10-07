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
        message: "กรุณากรอกรายละเอียดของคำขอ"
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
        message: "กรุณากรอกรายละเอียดของคำขอ"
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
        message: "กรุณากรอกรายละเอียดของคำขอ"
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