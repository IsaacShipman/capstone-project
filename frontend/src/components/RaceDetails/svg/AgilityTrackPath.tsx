import { useTheme } from '@mui/material';
import { forwardRef, useLayoutEffect, useRef, useState } from 'react';

const AgilityTrackPath = forwardRef<SVGSVGElement>((_, ref) => {
    const theme = useTheme();
    const primaryColor = theme.palette.primary.main;
    const pathRef = useRef<SVGPathElement | null>(null);
    const [viewBox, setViewBox] = useState<string | null>(null);

    useLayoutEffect(() => {
        if (pathRef.current) {
            const bbox = pathRef.current.getBBox();
            setViewBox(`${bbox.x - 50} ${bbox.y - (bbox.height / 2)} ${bbox.width + 100} ${bbox.height * 2}`);
        }
    }, []);

    return (
        <svg
            xmlSpace="preserve"
            viewBox={viewBox || '-51.57 -36.14 1117.77 678.99'}
            version="1.1"
            id="svg1"
            xmlns="http://www.w3.org/2000/svg"
            ref={ref}
        >
            <path
                className="track"
                d="M214.5 3H39L25 7L12 16L2.5 33V53.5L12 72.5L33 87L60.5 90H93.5H161.5H207H241.5L255.5 83.5L261.5 72.5L270.5 53.5L279.5 35.5L285 18L292 10.5L299 7H311L317 10.5L322.5 21L347.5 78L356.5 90L368.5 94L380.5 90L418 16L425.5 7H438.5L449 23.5L484.5 90L501.5 94H525.5H673.5L688.5 90L705.5 75L709.5 56V40L705.5 23.5L693 16L670.5 10.5H501.5L484.5 18L469.5 35.5L457 56L449 78L435 94L416.5 92L408.5 78L386 23.5L380.5 16L368.5 10.5H356.5L347.5 23.5L326.5 83.5L312.5 96L294 93L285 75L261.5 35.5L250 21L236.5 10.5L214.5 3Z"
                id="path5"
                stroke={primaryColor}
                strokeWidth="25px"
                fill="none"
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

export default AgilityTrackPath;
