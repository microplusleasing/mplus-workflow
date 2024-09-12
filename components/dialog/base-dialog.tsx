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

interface BaseDialogPropsBase {
    children?: React.ReactNode
    dialogTitle: string
    dialogDescription: string
    isOpen: boolean
    setIsOpen: (isOpen: boolean) => void
}

interface withButton extends BaseDialogPropsBase {
    btnSubmitLabel: string
    onSubmit: () => Promise<void> | void
}

interface withoutButton extends BaseDialogPropsBase {
    btnSubmitLabel?: never
    onSubmit?: never
}

type BaseDialogProps = withButton | withoutButton

export function BaseDialog({
    children,
    dialogTitle,
    dialogDescription,
    isOpen,
    setIsOpen,
    btnSubmitLabel,
    onSubmit
}: BaseDialogProps) {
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
            <DialogContent className="w-full">
                <DialogHeader>
                    <DialogTitle>
                        {dialogTitle}
                    </DialogTitle>
                    <DialogDescription>
                        {dialogDescription}
                    </DialogDescription>
                </DialogHeader>
                {children}
                {btnSubmitLabel && (
                    <DialogFooter>
                        <Button
                            type="submit"
                            onClick={async () => {
                                const result = onSubmit()
                                result instanceof Promise ? await result : result;
                            }}
                        >
                            {btnSubmitLabel}
                        </Button>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    )
}
