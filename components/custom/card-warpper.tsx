"use client"

import {
    Card,
    CardContent,
    CardFooter,
    CardHeader
} from "../ui/card";

import { Header } from "@/components/custom/header";
import { BackButton } from "@/components/custom/back-button";

interface CardWrapperProps {
    children: React.ReactNode;
    headerLabel: string;
    backButtonLabel?: string;
    backButtonHref?: string;
    showSocial?: boolean;
}

export const CardWarpper = ({
    children,
    headerLabel,
    backButtonLabel,
    backButtonHref,
    showSocial
}: CardWrapperProps) => {
    return (
        <Card className="w-[400px] shadow-md">
            <CardHeader>
                <Header label={headerLabel} />
            </CardHeader>
            <CardContent>
                {children}
            </CardContent>
            {backButtonHref && backButtonLabel && (
                <>
                    <CardFooter>
                        <BackButton
                            label={backButtonLabel}
                            href={backButtonHref}>
                        </BackButton>
                    </CardFooter>
                </>
            )}
        </Card>
    );
};