// Server only: pushes real-time workflow events to connected users.
import type { Server } from "socket.io";
import { sqldb } from "@/lib/sqldb";

declare global {
  var __io: Server | undefined;
}

const rooms = (usernames: (string | null | undefined)[]) =>
  Array.from(
    new Set(
      usernames
        .filter((u): u is string => !!u)
        .map((u) => `user:${u.toLowerCase()}`),
    ),
  );

/* ... same rule as fetchapproverequestheaderlist : LOA list of the stage + line OA at stage 1 ... */
const findApprovers = async (
  subjectId: string | null,
  stage: number | null,
  lineOa: string | null,
): Promise<(string | null)[]> => {
  if (!subjectId || !stage) return [];

  const list = await sqldb.x_SUBJECT_LOA_LIST.findMany({
    where: { SUBJECT_ID: subjectId, LOA_STAGE: stage },
    select: { LOA_ID: true },
  });

  const approvers: (string | null)[] = list.map((item) => item.LOA_ID);
  if (stage === 1) approvers.push(lineOa);
  return approvers;
};

/**
 * Call after a request header has been updated in the database.
 * previousStage = STAGE_FLOW before the update.
 * Never throws: a notification problem must not fail the workflow action.
 */
export const publishWorkflowChange = async (
  docId: string,
  previousStage: number | null,
): Promise<void> => {
  try {
    const io = globalThis.__io;
    if (!io) {
      console.warn("Socket.IO is not attached (check server.js)");
      return;
    }

    const header = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
      where: { DOC_ID: docId },
    });
    if (!header) return;

    const previous = await findApprovers(header.SUBJECT_ID, previousStage, header.LOA_ID);
    const current = await findApprovers(header.SUBJECT_ID, header.STAGE_FLOW, header.LOA_ID);

    /* ... refresh lists and badge for everyone involved ... */
    const involved = rooms([header.REQUESTER, ...previous, ...current]);
    if (involved.length > 0) io.to(involved).emit("workflow:changed");

    /* ... popup only when the request has just arrived at a new stage ... */
    const isNewForApprovers =
      header.IS_ACTIVE === true &&
      header.IS_APPROVED !== true &&
      header.STAGE_FLOW !== null &&
      header.STAGE_FLOW !== previousStage;

    const targets = rooms(current);
    if (isNewForApprovers && targets.length > 0) {
      io.to(targets).emit("request:new", {
        docId: header.DOC_ID,
        docNo: header.DOC_NO,
        title: header.TITLE_NAME,
      });
    }
  } catch (e) {
    console.error("publishWorkflowChange failed:", e);
  }
};
