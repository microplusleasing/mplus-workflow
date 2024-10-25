"use client"

import HeaderBar from "@/components/custom/header-bar";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const DashboardPage = () => {

    const configPageBtn = [
        { id: '1', page_name: `หน้ารายการคำขอทั่วไป`, page_redirect: `/workflow` },
        { id: '2', page_name: `หน้าตั้งค่ารายการคำขอทั่วไป`, page_redirect: `/loa-setting` },

    ]

    const router = useRouter();
    return (
        <div>
            <HeaderBar pagename="Dashboard" isHomePage={true} />
            <div className="flex flex-col items-center justify-center min-h-screen">
                {/* <Timeline /> */}
                {configPageBtn.map((item) => (
                    <Button key={item.id}
                        className="w-[95%] md:w-[60%] flex flex-row justify-center items-center mt-5"
                        onClick={() => {
                            router.push(item.page_redirect)
                        }} >
                        {item.page_name}
                    </Button>
                ))}
            </div>
        </div>
    );
}

export default DashboardPage;