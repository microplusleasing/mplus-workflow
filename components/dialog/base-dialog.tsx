import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

interface BaseDialogProps {
    children?: React.ReactNode
    width?: string
    footer?: React.ReactNode
    disableClickOutside?: boolean
    dialogTitle: string
    dialogDescription: string
    isOpen: boolean
    setIsOpen: (isOpen: boolean) => void
}


export function BaseDialog({
    children,
    width,
    footer,
    disableClickOutside,
    dialogTitle,
    dialogDescription,
    isOpen,
    setIsOpen
}: BaseDialogProps) {
    const widthClass = width ? `min-w-[${width}]` : "w-full"
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    className="hidden"
                >
                    {dialogTitle}
                </Button>
            </DialogTrigger>
            {/* <DialogContent className="sm:max-w-[425px]"> */}
            <DialogContent 
            className={`${widthClass} min-h-[80%] max-h-[95%] overflow-hidden px-0`}
            onInteractOutside={(e) => {
                disableClickOutside ? e.preventDefault() : null
            }}
            >
                <DialogHeader className="px-6">
                    <DialogTitle>
                        {dialogTitle}
                    </DialogTitle>
                    <DialogDescription>
                        {dialogDescription}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto px-6 py-6">
                    {children}
                </div>

                    <DialogFooter className="px-6">
                        {footer}
                    </DialogFooter>

            </DialogContent>
        </Dialog>
    )
}
