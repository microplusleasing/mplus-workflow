"use server"

import { sqldb } from "@/lib/sqldb";
import { v4 as uuidv4 } from 'uuid';

export const createRequest = async () => {
    await sqldb.x_REQUEST_OTHER_HEADER.create({
        data: {
            DOC_ID: uuidv4(),
            REQUESTER: '654003',
            TITLE_NAME: 'คำขอเบิกงบเพื่อซื้อ Laptop Lenovo ในการทำงาน',
            SUBJECT_ID: '001',
            STAGE_LOA: 1,
            LOA_ID: '10654004',
        },
    });

    return { status: 'success' };
}

