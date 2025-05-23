import { useEffect, useRef, useState } from 'react';
import EnduranceTrackPath from './svg/EnduranceTrackPath';
import EnduranceTrackBase from './svg/EnduranceTrackBase';
import { createScope, svg, createSpring, createTimeline } from 'animejs';
import './svg/TrackVisualStyles.css'
import AgilityTrackBase from './svg/AgilityTrackBase';
import AgilityTrackPath from './svg/AgilityTrackPath';
import DragTrackBase from './svg/DragTrackBase';
import DragTrackPath from './svg/DragTrackPath';

interface Highlight {
    percentage: number;
    time_sec: number;
    power: number; 

}

interface RaceTrackVisualProps {
    highlights: Highlight[];
    type: 'endurance' | 'agility' | 'drag' | (string & {});
    animDuration?: number;
    hasPowerViolations?: boolean;
}

const RaceTrackVisual: React.FC<RaceTrackVisualProps> = ({ highlights, animDuration = 5000, type, hasPowerViolations }) => {
    const root = useRef<HTMLDivElement>(null);
    const trackRef = useRef<SVGSVGElement>(null);
    const [tooltip, setTooltip] = useState<{ visible: boolean; x: number; y: number; content: string }>({
        visible: false,
        x: 0,
        y: 0,
        content: '',
    });

    useEffect(() => {
        const scope = createScope({ root }).add(() => {
            const carElement = document.querySelector('.car');
            const trackPath = document.querySelector('.track');
            const transport = createTimeline();

            if (!carElement || !trackPath) return;

            const motionPath = svg.createMotionPath(trackPath);

            transport.add(carElement, {
                translateX: motionPath.translateX,
                translateY: motionPath.translateY,
                rotate: motionPath.rotate,
                ease: 'linear',
                duration: type === 'agility' ? animDuration / 3 : animDuration,
                loop: type === 'agility' ? 2 : 0,
            }, 0);

            transport.add(svg.createDrawable(trackPath), {
                draw: '0 1',
                ease: 'linear',
                duration: type === 'agility' ? animDuration / 3 : animDuration,
                loop: type === 'agility' ? 2 : 0,
            }, 0);

          
            const totalLength = (trackPath as SVGPathElement).getTotalLength();

            highlights.forEach((highlight, i) => {
                const startLen = (highlight.percentage / 100) * totalLength;
                const point = (trackPath as SVGPathElement).getPointAtLength(startLen);

                const core = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                core.setAttribute("cx", point.x.toString());
                core.setAttribute("cy", point.y.toString());
                core.setAttribute("r", "15px");
                core.setAttribute("fill", "red");
                core.setAttribute("opacity", "0");

                core.addEventListener('mouseenter', (e) => {
                    
                    
                    // Get the cursor position relative to the viewport
                    const rect = (e.currentTarget as Element).getBoundingClientRect();
                    const x = e.clientX;
                    const y = e.clientY;
                    

                    const minutes = Math.floor(highlight.time_sec / 60);
                    const seconds = Math.floor(highlight.time_sec % 60);
                    const timeFormatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                    
                    setTooltip({
                        visible: true,
                        x: x,
                        y: y - 30,
                        content: `${highlight.power.toFixed(1)} Watts at ${timeFormatted}`

                    });
                });
                
                // Fix the stale closure issue
                core.addEventListener('mouseleave', () => {
                    setTooltip(prevState => ({ ...prevState, visible: false }));
                });

                const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                ring.setAttribute("cx", point.x.toString());
                ring.setAttribute("cy", point.y.toString());
                ring.setAttribute("r", "15px");
                ring.setAttribute("stroke", "red");
                ring.setAttribute("stroke-width", "2");
                ring.setAttribute("fill", "red");
                ring.setAttribute("opacity", "0");
                ring.setAttribute("style", "filter: blur(5px);");

                // Add the same event listeners to the ring element
                ring.addEventListener('mouseenter', (e) => {
                    const minutes = Math.floor(highlight.time_sec / 60);
                    const seconds = Math.floor(highlight.time_sec % 60);
                    const timeFormatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                    
                    setTooltip({
                        visible: true,
                        x: e.clientX,
                        y: e.clientY - 30,

                        content: `${highlight.power.toFixed(1)} Watts at ${timeFormatted}`
                    });
                });

                ring.addEventListener('mouseleave', () => {
                    setTooltip(prevState => ({ ...prevState, visible: false }));
                });

             

                trackRef.current?.appendChild(ring);
                trackRef.current?.appendChild(core);

                const label = `start-${i}`;
                transport.label(label, highlight.percentage / 100 * animDuration)
                    .add(core, {
                        r: [
                            { to: "20px", ease: 'inOut(3)', duration: 200 },
                            { to: "10px", ease: createSpring({ stiffness: 300 }) }
                        ],
                        opacity: [
                            { to: "1", ease: 'inOut(3)', duration: 200 },
                            { to: "1", ease: createSpring({ stiffness: 300 }) }
                        ],
                        loop: false,
                    }, label)
                    .add(ring, {
                        r: [
                            { to: "30px", ease: 'inOut(3)', duration: 200 },
                            { to: "15px", ease: createSpring({ stiffness: 300 }) }
                        ],
                        opacity: [
                            { to: "0.2", ease: 'inOut(3)', duration: 200 },
                            { to: "0.2", ease: createSpring({ stiffness: 300 }) }
                        ],
                        loop: false,
                    }, label);
            });
        });

        return () => {
            scope?.revert();
        };
    }, [highlights, animDuration]);

    const TrackBase = type === 'endurance' ? EnduranceTrackBase : type === 'agility' ? AgilityTrackBase : type === 'drag' ? DragTrackBase : null;
    const TrackPath = type === 'endurance' ? EnduranceTrackPath : type === 'agility' ? AgilityTrackPath : type === 'drag' ? DragTrackPath : null;

    return (
        <div className='relative w-full h-full select-none svg-3d-wrapper' ref={root}>
            <div className="orbital-group">
                <div id="base-svg">
                    {TrackBase && <TrackBase />}
                </div>
                <div id="overlay-svg">
                    {TrackPath && <TrackPath ref={trackRef} />}
                </div>
            </div>
            
            {/* Tooltip */}
            {tooltip.visible && (
                <div
                    className="fixed z-[9999] bg-gradient-to-br from-red-500 to-pink-700 text-white px-4 py-2 rounded-xl shadow-xl pointer-events-none transition-opacity duration-200"
                    style={{
                    left: `${tooltip.x - 340}px`,
                    top: `${tooltip.y-320}px`,
                    transform: 'translate(-50%, -100%)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(6px)',
                    maxWidth: '240px'
                    }}
                >
                    <div className="font-medium text-sm leading-tight">{tooltip.content}</div>
                </div>
                )}

         
        </div>
    );
};

export default RaceTrackVisual;