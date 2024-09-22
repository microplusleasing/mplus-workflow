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

interface AuthDialogProps {
    isOpen: boolean
}

export const AuthDialog = ({
    isOpen,
}: AuthDialogProps) => {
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
                        UnAuthorized
                    </DialogTitle>
                    <DialogDescription>
                        ไม่สามารถทำรายการได้เนื่องจาก session หมดอายุ
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                        <Button
                            type="button"
                            onClick={() => {
                                router.push("/login")
                            }}
                        >
                            ไปที่หน้า Login
                        </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}