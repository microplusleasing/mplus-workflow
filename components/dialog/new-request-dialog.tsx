import { BaseDialog } from "@/components/dialog/base-dialog";
import { Button } from "@/components/ui/button";
import { INewRequestNotice } from "@/hooks/use-workflow-socket";

interface NewRequestDialogProps {
  notices: INewRequestNotice[];
  onClose: () => void;
  onView: () => void;
}

export const NewRequestDialog = ({ notices, onClose, onView }: NewRequestDialogProps) => (
  <BaseDialog
    disableClickOutside={true}
    dialogTitle="มีคำขอใหม่รออนุมัติ 🔔"
    dialogDescription={`คำขอใหม่ ${notices.length} รายการ`}
    isOpen={notices.length > 0}
    setIsOpen={(open) => {
      if (!open) onClose();
    }}
    footer={
      <Button className="w-full" onClick={onView}>
        ดูรายการรออนุมัติ
      </Button>
    }
  >
    <ul className="space-y-2">
      {notices.map((notice) => (
        <li key={notice.docId} className="rounded-md border p-3">
          <p className="font-semibold">{notice.docNo}</p>
          <p className="text-sm text-gray-600">{notice.title}</p>
        </li>
      ))}
    </ul>
  </BaseDialog>
);
