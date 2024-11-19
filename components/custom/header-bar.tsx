import { useRouter } from "next/navigation";
import { useMediaQuery } from "react-responsive";
import { Button } from "@/components/ui/button";
import {
    Menubar,
    MenubarMenu,
    MenubarTrigger,
    MenubarContent,
    MenubarRadioItem,
    MenubarShortcut,
} from "@/components/ui/menubar";
import { ExitIcon, HomeIcon, HamburgerMenuIcon, PersonIcon } from "@radix-ui/react-icons";
import { useState, useEffect } from "react";
// import { ConfirmDialog } from "@/components/dialog/confirm-dialog";
import { ConfirmDialog } from "@/components/dialog/confirm-dialog";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { logout } from "@/lib/authentication";
import { BeatLoader } from "react-spinners";
import { fetchuserinfo } from "@/lib/user-service";
import { Userdata } from "@/lib/session";

interface HeaderBarProps {
    pagename: string;
    isHomePage?: boolean;
}

export const HeaderBar = ({ pagename, isHomePage }: HeaderBarProps) => {
    const router = useRouter()

    const [userData, setUserData] = useState<Userdata | undefined>(undefined)

    const [isOpenUserinfoDialog, setIsOpenUserinfoDialog] = useState(false)
    const [isOpenDialog, setIsOpenDialog] = useState(false)
    const [dialogType, setDialogType] = useState<"logout" | "gohome" | null>(null)

    const [loadingDialog, SetLoadingDialog] = useState(false)
    const [isClient, setIsClient] = useState(false)

    const isMobile = useMediaQuery({ query: `(max-width: 640px)` })
    const isTablet = useMediaQuery({ query: `(max-width: 768px)` })
    const isWeb = useMediaQuery({ query: `(min-width: 768px)` })
    const [isScrolled, setIsScrolled] = useState(false)

    useEffect(() => {
        setSession()
        setIsClient(true); // Ensure that this code only runs on the client
        const handleScroll = () => {
            if (window.scrollY > 1) { // Change occurs after scrolling 200px
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };

    }, []);

    const setSession = async () => {
        /* ... get session via api ... */
        const data = await fetchuserinfo()

        if (data.isError) {
            return;
        }

        if (data.data && data.data.data) {
            setUserData(data.data.data)
        }
    }

    const handleOpenDialog = (type: "logout" | "gohome") => {
        setDialogType(type);
        setIsOpenDialog(true)
    }

    const signout = async () => {
        setTimeout(() => {
            SetLoadingDialog(true)
        }, 500)

        await logout()
        router.push(`/login`)
    };

    const gohome = async () => {
        router.push(DEFAULT_LOGIN_REDIRECT)
        setTimeout(() => {
            SetLoadingDialog(true)
        }, 500)
    }

    const onClickUserinfo = async () => {
        setIsOpenUserinfoDialog(true)
    }

    const dialogConfig = {
        logout: {
            dialogTitle: "ยืนยันการ Logout",
            dialogDescription: "ท่านต้องการที่จะออกจากระบบใช่หรือไม่",
            onConfirm: signout,

        },
        gohome: {
            dialogTitle: "ไปยังหน้า Home",
            dialogDescription: "ท่านต้องการที่จะไปยังหน้า Home หรือไม่",
            onConfirm: gohome
        }
    }

    if (!isClient) {
        return null; // Ensure that this component does not render during server-side rendering
    }

    return (
        <div
            className={`sticky top-0 z-50 h-[5vh] w-full flex items-center justify-between p-4 
            ${isScrolled ? "shadow-md bg-gradient-to-b from-gray-100 to-gray-200" : "bg-none"} transition-all duration-300`}
        >
            <div className="text-base sm:text-lg md:text-2xl ml-4 p-4">
                {pagename}
            </div>
            <div className="flex flex-row-reverse space-x-reverse space-x-4">
                {!isMobile && (
                    <>
                        {false && (
                            <>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => {
                                        handleOpenDialog("logout")
                                    }}
                                >
                                    <ExitIcon className="h-4 w-4 text-gray-500" />
                                </Button>
                            </>
                        )}
                        {(isWeb && !isHomePage) && (
                            <>
                                {false && (
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => {
                                            handleOpenDialog("gohome")
                                        }}
                                    >
                                        <HomeIcon className="h-4 w-4 text-gray-500" />
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => {
                                        onClickUserinfo()
                                    }}
                                >
                                    <PersonIcon className="h-4 w-4 text-gray-500" />
                                </Button>
                            </>
                        )}
                    </>
                )}
                {(isMobile || isTablet) && (
                    <Menubar>
                        <MenubarMenu>
                            <MenubarTrigger>
                                <HamburgerMenuIcon className="h-4 w-4 text-gray-500" />
                            </MenubarTrigger>
                            <MenubarContent>
                                {!isHomePage && (
                                    <>
                                        <MenubarRadioItem
                                            value="home"
                                            onClick={() => {
                                                onClickUserinfo()
                                            }}
                                        >
                                            ข้อมูลผู้ใช้งาน
                                            <MenubarShortcut>
                                                <PersonIcon />
                                            </MenubarShortcut>
                                        </MenubarRadioItem>
                                        {false && (
                                            <MenubarRadioItem
                                                value="home"
                                                onClick={() => {
                                                    handleOpenDialog("gohome")
                                                }}
                                            >
                                                กลับไปหน้า Home
                                                <MenubarShortcut>
                                                    <HomeIcon />
                                                </MenubarShortcut>
                                            </MenubarRadioItem>
                                        )}
                                    </>
                                )}
                                {false && (
                                    <>
                                        {isMobile && (
                                            <MenubarRadioItem
                                                value="logout"
                                                onClick={() => {
                                                    handleOpenDialog("logout")
                                                }}
                                            >
                                                ออกจากระบบ
                                                <MenubarShortcut>
                                                    <ExitIcon />
                                                </MenubarShortcut>
                                            </MenubarRadioItem>
                                        )}
                                    </>
                                )}
                            </MenubarContent>
                        </MenubarMenu>
                    </Menubar>
                )}
            </div>
            {/* Confirm Dialog */}
            {dialogType && (
                <ConfirmDialog
                    isOpen={isOpenDialog}
                    setIsOpen={setIsOpenDialog}
                    dialogTitle={dialogConfig[dialogType].dialogTitle}
                    dialogDescription={[dialogConfig[dialogType].dialogDescription]}
                    onConfirm={dialogConfig[dialogType].onConfirm}
                />
            )}
            {/* User info dialog */}
            <BaseDialog
                disableClickOutside={true}
                dialogTitle="ข้อมูลผู้ใช้งาน"
                dialogDescription="รายละเอียดข้อมูลผู้ใช้งาน"
                isOpen={isOpenUserinfoDialog}
                setIsOpen={setIsOpenUserinfoDialog}
            >
                <div className="flex flex-col items-center justify-center">
                    <div className="flex flex-col items-center justify-center">
                        <div className="text-lg font-bold">ชื่อ: {userData?.full_name}</div>
                        <div className="text-lg font-bold">อีเมล: {userData?.email}</div>
                    </div>
                </div>
            </BaseDialog>
            {/* Loading Dialog */}
            <BaseDialog
                disableClickOutside={true}
                disableCloseButton={true}
                dialogTitle="กรุณารอสักครู่"
                dialogDescription=""
                isOpen={loadingDialog}
                setIsOpen={() => false}
            >
                <div className="flex items-center justify-center h-[120px]">
                    <BeatLoader />
                </div>
            </BaseDialog>
        </div>
    );
};

export default HeaderBar;

// make BaseDialog with reduct boilerplate code for dialog