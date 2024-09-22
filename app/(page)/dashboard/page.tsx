"use client"

import HeaderBar from "@/components/custom/header-bar";
import { useRouter } from "next/navigation";

const DashboardPage = () => {

    const router = useRouter();
    return (
        <div>
            <HeaderBar pagename="Dashboard" isHomePage={true} />
            <div className="flex flex-col items-center justify-center">
                {/* <Timeline /> */}
                <button onClick={() => {
                    router.push('/workflow')
                }} className="mt-4 p-2 bg-blue-500 text-white rounded">
                    Workflow page
                </button>
            </div>
        </div>
    );
}

export default DashboardPage;