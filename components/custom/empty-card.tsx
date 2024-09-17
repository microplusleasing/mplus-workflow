import {
    Card, CardHeader, CardTitle, CardDescription, CardContent
} from "@/components/ui/card";
import { ArchiveIcon } from "@radix-ui/react-icons";
import { BaseDialog } from "@/components/dialog/base-dialog";

interface EmptyCardProps {
    title: string;
    subtitle?: string;
}

export const EmptyCard = ({
    title,
    subtitle,
}: EmptyCardProps) => {
    return (
        <div className="flex flex-col items-center justify-center w-full">
            <Card className="w-[95%]">
                <CardHeader>
                    <CardTitle className="text-center">{title}</CardTitle>
                    <CardDescription>{subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center">
                    {/* Additional content can go here */}
                    <ArchiveIcon className="h-10 w-10 text-gray-300" />
                </CardContent>
            </Card>
        </div>
    );
}

export default EmptyCard;

