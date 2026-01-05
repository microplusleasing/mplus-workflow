"use client"

import { useEffect, useState } from "react"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { setSessionWithToken } from "@/lib/authentication"
import { useRouter } from "next/navigation"

const OracleTokenAuthorizePage = ({ params }: { params: { params: string[] } }) => {

    const [isParam, setParam] = useState<boolean>(false)
    const [headerText, setHeaderText] = useState<string>('')
    const [description, setDescription] = useState<string>('')
    const [triggerSuccess, setTriggerSuccess] = useState<boolean>(false)
    const router = useRouter()

    useEffect(() => {

        const setSession = async () => {
            setHeaderText('waiting authorization ...')
            setDescription('verify authorize with oracle database token...')
            if (params?.params) {
                const { params: [pagename, token] } = params


                console.log(`pagename: ${pagename} , token: ${token}`)
                setParam(true)

                const setSessionSuccess = await setSessionWithToken(token)

                if (!setSessionSuccess) {
                    if (!triggerSuccess) {
                        setHeaderText('Fail Authorization ❌')
                        setDescription(`Not found Token : Token doesn't match with any username in oracle database`)
                    }
                } else {
                    setTriggerSuccess(true)
                    setHeaderText('Success Authorization ✅')
                    setDescription(`Verify Token access from oracle success !`)
                    // Redirect after setting header text
                    setTimeout(() => {
                        router.push(`/${pagename}`)
                    }, 500);
                }

            } else {
                setHeaderText('Fail Authorization')
                setDescription('Not found token or page for redirect : URL wrong format')
            }

        }

        setSession()

    }, [params])

    return (
        <div
            className="flex flex-col items-center justify-center w-full h-full"
        >

            <Card className="w-[400px]">
                <CardHeader>
                    <CardTitle>
                        {headerText}
                    </CardTitle>
                    <CardDescription>
                        {description}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                </CardContent>
            </Card>
        </div>
    );


}

export default OracleTokenAuthorizePage;