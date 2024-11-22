import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface LoaSettingConfirmDialogProps {
    isOpen: boolean,
    subject_id: string,
    subject_name: string,
    setIsOpen: (isOpen: boolean) => void,
    onConfirm: () => Promise<void>,
    onCancle: () => Promise<void>
}

export const LoaSettingConfirmDialog = ({
    isOpen,
    subject_id,
    subject_name,
    setIsOpen,
    onConfirm,
    onCancle
}: LoaSettingConfirmDialogProps) => {

    const handleCancle = async () => {
        await onCancle()
        setIsOpen(false)
    }

    const handleConfirm = async () => {
        await onConfirm()
        setIsOpen(false)
    }

    return(
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        แจ้งเตือนการเปลี่ยนแปลงข้อมูลการตั้งค่า
                    </AlertDialogTitle>
                    มีการเปลี่ยนแปลงหัวข้อ ' {subject_name} ' ข้อมูลที่ถูกแก้ไขจะถูกคืนค่าหากไม่ได้บันทึก ท่านต้องการที่จะบันทึกรายการหรือไม่
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={handleCancle}>ยกเลิก</AlertDialogCancel>
                    <AlertDialogAction onClick={handleConfirm}>ยืนยัน</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}