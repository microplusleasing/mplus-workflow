import { NextResponse } from "next/server";
import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { maporacleuser } from '@/lib/oracle-mapping';

export const POST = async (req: Request): Promise<NextResponse> => {

  const session = await getSession()

  const username = session?.userdata.username

  if (!username) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  /* ดึงค่า approved จาก user เพื่อหาว่าเป็น approver ใน stage ไหนบ้าง */

  const filterLoaList = await sqldb.x_SUBJECT_LOA_LIST.findMany({
    where: {
      LOA_ID: username,
    },
    select: {
      SUBJECT_ID: true,
      LOA_STAGE: true,
      LOA_ID: true
    }
  })

  if (filterLoaList.length === 0) {
    return NextResponse.json({ message: `ไม่พบการกำหนด loa stage ภายใต้ user : ${username}` }, { status: 404 })
  }

  /* ดึงข้อมูลจากฐานข้อมูล X_REQUEST_OTHER_HEADER โดยมีเงื่อนไขตามค่า requestLoaList.SUBJECT_ID = x_REQUEST_OTHER_HEADER.SUBJECT_ID และ requestLoaList.LOA_STAGE = x_REQEUST_OTHER_HEADER.STAGE_FLOW */
  const approveRequestOtherHeaderList = await sqldb.x_REQUEST_OTHER_HEADER.findMany({
    where: {
      OR: filterLoaList.map((filter) => ({
        AND: [
          { SUBJECT_ID: filter.SUBJECT_ID },
          { STAGE_FLOW: filter.LOA_STAGE },
          {
            OR: [
              {IS_APPROVED: null},
              {IS_APPROVED: { not: true}}
            ]
          }
        ],
      })),
    },
    orderBy: {
      DOC_NO: 'desc'
    },
    include: {
      X_SUBJECT_LOA: {
        select: {
          SUBJECT_NAME: true,
        }
      }
    }
  });

  /* ... เพื่ม field ที่บอกสถานะของรายการว่าอยู่ในสถานะอนุมัติหรือไม่ 
  โดยแต่ละ row ให้เราดูจากค่า subject_id ของ approveRequestOtherHeaderList แล้วนำ subject_id มาเช็คกับ x_SUBJECT_LOA_LIST 
  และ x_REQUEST_OTHER_DETAIL_COMMENT โดยถ้า x_REQUEST_OTHER_DETAIL_COMMENT.UPD_USER ตรงกับ x_SUBJECT_LOA_LIST.LOA_ID ใดก็ได้ (some) ให้อนุมัตได้ */
  for (let i = 0; i < approveRequestOtherHeaderList.length; i++) {
    const requestOtherDetailComment = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findMany({
      where: {
        DOC_NO: approveRequestOtherHeaderList[i].DOC_NO,
        UPD_USER: username
      }
    })

    if (requestOtherDetailComment.length > 0) {
      approveRequestOtherHeaderList[i].IS_APPROVED = true
    } else {
      approveRequestOtherHeaderList[i].IS_APPROVED = false
    }
  }

  const addonfild = await maporacleuser(approveRequestOtherHeaderList, 'REQUESTER')

  if (approveRequestOtherHeaderList.length === 0) {
    return NextResponse.json({ message: `ไม่มีรายการรออนุมัติภายใต้ user : ${username}` }, { status: 404 })
  }

  return NextResponse.json(addonfild, { status: 200 })
}