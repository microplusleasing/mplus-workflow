import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

interface ConfirmDialogProps {
    isOpen: boolean
    setIsOpen: (isOpen: boolean) => void
    onConfirm: () => Promise<void>
    dialogTitle?: string
    dialogDescription?: string[]
}

export const ConfirmDialog = ({
    isOpen,
    setIsOpen,
    onConfirm,
    dialogTitle,
    dialogDescription
}: ConfirmDialogProps) => {
    const handleCancle = () => {
        setIsOpen(false)
    }

    const handleConfirm = async () => {
        await onConfirm()
        setIsOpen(false)
    }
    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>
                <Button variant="outline" className="hidden">Show Dialog</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        {dialogTitle ?? 'Dialog Title'}
                    </AlertDialogTitle>
                    {dialogDescription && dialogDescription.length > 1 ? (
                        dialogDescription.map((desc, index) => (
                            <AlertDialogDescription
                                key={index}>
                                {desc}
                            </AlertDialogDescription>
                        ))
                    ) : (
                        <AlertDialogDescription>
                            Dialog Description
                        </AlertDialogDescription>
                    )}
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={handleCancle}>ยกเลิก</AlertDialogCancel>
                    <AlertDialogAction onClick={handleConfirm}>ยืนยัน</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}