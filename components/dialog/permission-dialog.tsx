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

interface PermissionDialogProps {
    isOpen: boolean
}

export const PermissionDialog = ({
    isOpen,
}: PermissionDialogProps) => {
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
                        Permission denied !
                    </DialogTitle>
                    <DialogDescription>
                        ไม่สามารถทำรายการได้เนื่องจากคุณไม่มีสิทธิ์ในหน้านี้
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    {false && (
                        <>
                            <Button
                                type="button"
                                // onClick={() => {
                                //     router.push("/dashboard")
                                // }}
                                onClick={() => {
                                    //
                                }}
                            >
                                ไปที่หน้า Home
                            </Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}