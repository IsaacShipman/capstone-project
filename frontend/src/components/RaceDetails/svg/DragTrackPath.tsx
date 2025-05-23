import { useTheme } from '@mui/material';
import { forwardRef, useLayoutEffect, useRef, useState } from 'react';

const DragTrackPath = forwardRef<SVGSVGElement>((_, ref) => {
    const theme = useTheme();
    const primaryColor = theme.palette.primary.main;
    const pathRef = useRef<SVGPathElement | null>(null);
    const [viewBox, setViewBox] = useState<string | null>(null);

    useLayoutEffect(() => {
        if (pathRef.current) {
            const bbox = pathRef.current.getBBox();
            const height = bbox.height * 2 > 0 ? bbox.height * 2 : 100;
            setViewBox(`${bbox.x - 50} ${bbox.y - (height / 2)} ${bbox.width + 150} ${height}`);
        }
    }, []);

    return (
        <svg
            xmlSpace="preserve"
            viewBox={viewBox || '0 0 200 100'}
            version="1.1"
            id="svg1"
            xmlns="http://www.w3.org/2000/svg"
            ref={ref}
        >
            <path
                className="track"
                d="M0 2.5H557"
                id="path5"
                stroke={primaryColor}
                strokeWidth="25px"
                fill="none"
                strokeLinecap="round"
                ref={pathRef}
            />
            <polygon
                className="car"
                points="60,0 0,30 0,-30"
                fill={primaryColor}
                opacity="1"
            />
        </svg>
    );
});

export default DragTrackPath;
