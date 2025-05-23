import { useLayoutEffect, useRef, useState } from 'react';

const DragTrackBase = () => {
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
            viewBox={viewBox || '0 0 200 100'}
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                ref={pathRef}
                d="M0 2.5H557"
                stroke={window.localStorage.getItem('theme') === 'dark' ? '#aaaaaa' : '#888888'}
                strokeWidth="25px"
                fill="none"
                opacity="1"
                strokeLinecap="round"
            />
        </svg>
    );
};

export default DragTrackBase;
