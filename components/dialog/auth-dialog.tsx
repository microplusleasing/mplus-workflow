"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "../ui/button";

interface AuthDialogProps {
    isOpen: boolean
    onClickButton: (() => void)
}

export const AuthDialog = ({
    isOpen,
    onClickButton
}: AuthDialogProps) => {
    return (
        <Dialog open={isOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    className="hidden"
                >
                    Button Name (not showed)
                </Button>
            </DialogTrigger>
            <DialogContent className={"sm:max-w-[425px]"}>
                <DialogHeader>
                    <DialogTitle>
                        UnAuthorized
                    </DialogTitle>
                    <DialogDescription>
                        ไม่สามารถทำรายการได้เนื่องจาก session หมดอายุ
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                        <Button
                            type="button"
                            onClick={onClickButton}
                        >
                            ไปที่หน้า Login
                        </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}