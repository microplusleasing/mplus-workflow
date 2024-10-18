"use client"

import HeaderBar from "@/components/custom/header-bar";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const DashboardPage = () => {

    const configPageBtn = [
        { page_name: `หน้ารายการคำขอทั่วไป`, page_redirect: `/workflow` },
        { page_name: `หน้าตั้งค่ารายการคำขอทั่วไป`, page_redirect: `/loa-setting` },

    ]

    const router = useRouter();
    return (
        <div>
            <HeaderBar pagename="Dashboard" isHomePage={true} />
            <div className="flex flex-col items-center justify-center">
                {/* <Timeline /> */}
                {configPageBtn.map((item) => (
                    <>
                        <Button
                            className="flex flex-row justify-center items-center mt-5 w-[95%]"
                            onClick={() => {
                                router.push(item.page_redirect)
                            }} >
                            {item.page_name}
                        </Button>
                    </>
                ))}
            </div>
        </div>
    );
}

export default DashboardPage;