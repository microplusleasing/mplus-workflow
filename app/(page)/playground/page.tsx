"use client"
import MultipleFileUpload from "@/components/custom/multiple-file-upload"

const PlaygroundPage = () => {
    const handleFilesChange = (files: any) => {
        // Handle the files change
        console.log(files);
    };

    return (
        <MultipleFileUpload onFilesChange={handleFilesChange}></MultipleFileUpload>
    );
}

export default PlaygroundPage;