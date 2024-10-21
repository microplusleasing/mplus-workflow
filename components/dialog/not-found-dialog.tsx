"use client"

import { useRouter } from "next/navigation";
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

interface NotFoundDialogProps {
    isOpen: boolean
}

export const NotFoundDialog = ({
    isOpen,
}: NotFoundDialogProps) => {
    const router = useRouter();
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
                        Data not found !
                    </DialogTitle>
                    <DialogDescription>
                        ไม่พบรายการข้อมูล
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}