"use client"

import HeaderBar from "@/components/custom/header-bar";
import Timeline from "@/components/custom/timeline";
import { createRequest } from "@/action/testcreate"

const DashboardPage = () => {
    const handleCreateRequest = async () => {
        try {
            await createRequest();
            // Handle success (e.g., show a success message or update the UI)
        } catch (error) {
            // Handle error (e.g., show an error message)
            console.error("Failed to create request:", error);
        }
    };

    return (
        <div>
            <HeaderBar pagename="Dashboard" isHomePage={true} />
            <div className="flex flex-col items-center justify-center">
                {/* <Timeline /> */}
                <button onClick={handleCreateRequest} className="mt-4 p-2 bg-blue-500 text-white rounded">
                    Create Request
                </button>
            </div>
        </div>
    );
}

export default DashboardPage;