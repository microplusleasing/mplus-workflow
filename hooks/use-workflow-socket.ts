import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

export interface INewRequestNotice {
  docId: string;
  docNo: string | null;
  title: string | null;
}

interface WorkflowSocketHandlers {
  onChanged: () => void;
  onNewRequest: (notice: INewRequestNotice) => void;
}

export const useWorkflowSocket = (handlers: WorkflowSocketHandlers) => {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const socket = io({ path: "/socket.io" });
    let hasConnected = false;

    socket.on("connect", () => {
      // after a reconnect, reload to catch up on events missed while offline
      if (hasConnected) handlersRef.current.onChanged();
      hasConnected = true;
    });
    socket.on("workflow:changed", () => handlersRef.current.onChanged());
    socket.on("request:new", (notice: INewRequestNotice) =>
      handlersRef.current.onNewRequest(notice),
    );

    return () => {
      socket.disconnect();
    };
  }, []);
};
