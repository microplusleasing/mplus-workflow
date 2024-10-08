"use client"

import HeaderBar from "@/components/custom/header-bar";
import { useEffect, useState } from "react";
import { fetchloasubjectlist } from "@/lib/setting-loa-service";
import { X_SUBJECT_LOA } from "@prisma/client";

const LoaSettingPage = () => {

    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined);
    const [loasubjectlist, setLoasubjectlist] = useState<X_SUBJECT_LOA[]>([]);

    useEffect(() => {
        fetchData();
    }, [])

    const fetchData = async () => {
        try {
            const res = await fetchloasubjectlist({});
            if (res.isError) {
                setError(res.responseData.message)
                return;
            }

            if (res.responseData.status !== 200) {
                setError(res.responseData.message);
                return;
            }

            if (res.responseData.data.length === 0) {
                setError(res.responseData.message);
                return;
            }

            if (res.responseData.data.length > 0) {
                console.log(res.responseData.data);
                setLoasubjectlist(res.responseData.data);
            }
            setSuccess(true);
        } catch (e: any) {

        }
    }

    return (
        <div className="flex flex-col items-center justify-center w-full">
            <HeaderBar
                pagename="ตั้งค่า LOA"
                isHomePage={false}
            />
            <div>
                <p>
                    Data of loa
                </p>
                <br/>
                {success && loasubjectlist.map((item, index) => (
                    <p key={index}>{item.SUBJECT_ID} - {item.SUBJECT_NAME}</p>
                ))}
            </div>
        </div>
    );
}

export default LoaSettingPage;