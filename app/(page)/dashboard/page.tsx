"use client"

import HeaderBar from "@/components/custom/header-bar";

const DashboardPage = () => {

    return (
        <div>
            <HeaderBar pagename="Dashboard" isHomePage={true} />
            <div className="flex flex-col items-center justify-center">
                {/* <Timeline /> */}
                <button onClick={() => {
                    console.log('click trigger!')
                }} className="mt-4 p-2 bg-blue-500 text-white rounded">
                    Create Request
                </button>
            </div>
        </div>
    );
}

export default DashboardPage;