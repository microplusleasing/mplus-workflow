"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDownIcon, ChevronUpIcon } from '@radix-ui/react-icons';

interface ReadMoreProps {
    text: string;
}

const ReadMore = ({ text }: ReadMoreProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const toggleReadMore = () => {
        setIsExpanded(!isExpanded);
    };

    if (text.length <= 100) {
        return <p>{text}</p>;
    }

    return (
        <div>
            <p className='text-gray-700'>
                {isExpanded ? text : `${text.substring(0, 100)}...`}
            </p>
            <Button
                className='mt-2 mb-6'
                size={'sm'}
                variant={'outline'}
                onClick={toggleReadMore}
            >
                {isExpanded ? (
                    <>
                        Show Less &nbsp;<ChevronUpIcon />
                    </>
                ) : (
                    <>
                        Show More &nbsp;<ChevronDownIcon />
                    </>
                )}
            </Button>
        </div>
    );
};

export default ReadMore;