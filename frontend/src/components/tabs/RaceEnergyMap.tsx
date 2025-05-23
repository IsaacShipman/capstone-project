import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useThemeMode } from '../../contexts/ThemeContext';

interface Point {
    x: number;
    y: number;
}

interface Segment {
    start: Point;
    end: Point;
    color: string;
    isCorner?: boolean;
}

interface Highlight {
    startPercent: number; 
    endPercent: number;  
    color: string;
    width?: number;
    label?: string;
}

interface PowerViolation {
    time_sec: number;
    power: number;
    position_percent: number;
}

interface RaceTrack {
    name: string;
    path: string;
    description?: string;
    raceId: number;
    startFinishPosition: number; 
    startFinishMarkerLength?: number;
}

interface RaceEnergyMapProps {
    teamId?: string;
    raceId?: number;
}

const RaceEnergyMap: React.FC<RaceEnergyMapProps> = ({ teamId, raceId: propRaceId }) => {
    const { theme } = useThemeMode(); // Get the current theme

    // Race tracks data
    const raceTracks: RaceTrack[] = [
        {
            name: "Race 1",
            path: "M0 2.5H8H14H19H26.5H38.5H49.5H63H79.5H93.5H106.5H120H136H153.5H164H176H189H201.5H213.5H228.5H246H258H276H288H301H317.5H331.5H346H360H373H398.5H412.5H426H439.5H449.5H463H480H493.5H517H526H533.5H546.5H561.5H573.5H586H599H613H630H640.5H654.5H666H677H699H720H729",
            description: "Drag Race",
            raceId: 1,
            startFinishPosition: 0,
            startFinishMarkerLength: 2,
        },
        {
            name: "Race 2",
            path: "M214.5 3H39L25 7L12 16L2.5 33V53.5L12 72.5L33 87L60.5 90H93.5H161.5H207H241.5L255.5 83.5L261.5 72.5L270.5 53.5L279.5 35.5L285 18L292 10.5L299 7H311L317 10.5L322.5 21L347.5 78L356.5 90L368.5 94L380.5 90L418 16L425.5 7H438.5L449 23.5L484.5 90L501.5 94H525.5H673.5L688.5 90L705.5 75L709.5 56V40L705.5 23.5L693 16L670.5 10.5H501.5L484.5 18L469.5 35.5L457 56L449 78L435 94L416.5 92L408.5 78L386 23.5L380.5 16L368.5 10.5H356.5L347.5 23.5L326.5 83.5L312.5 96L294 93L285 75L261.5 35.5L250 21L236.5 10.5L214.5 3Z",
            description: "Agility",
            raceId: 2,
            startFinishPosition: 0,
            startFinishMarkerLength: 0.7,
        },
        {
            name: "Race 3",
            path: "M190 17L314 126.5L379 183.5L402.5 201.5L419 213L440.5 219.5L522 222.5H541L558.5 227.5L573 237L585 245.5L623.5 323L630.5 335L642 341L651 345.5H665.5L767.5 312H781L789.5 317.5L795.5 326.5L814.5 383.5V395.5L810 405.5L795.5 416L781 421L105.5 416L87.5 409.5L74.5 395.5L69 378.5L74.5 361.5L87.5 348.5L101.5 341H115L205.5 353L215.5 345.5L224.5 335L228 323L224.5 312L215.5 305.5L69 241.5L61 233L56 222.5L61 210L128.5 153.5L139 148.5H149.5L159.5 153.5L308 293L314 300L318 305.5V317.5L323 330L333.5 341L343.5 345.5L357.5 348.5H508.5L522 341L532.5 330V317.5L526.5 305.5L512.5 296L496 293H425H402.5L388.5 286L174 82.5L165 78.5L149.5 75L131.5 78.5L49.5 111.5L25 117L7.5 111.5L3 97.5L7.5 82.5L19 67.5L32 54.5L49.5 43.5L136 7L149.5 3.5L170.5 7L190 17Z",
            description: "Endurance",
            raceId: 3,
            startFinishPosition: 0,
            startFinishMarkerLength: 0.4,

        }
    ];


    const [selectedRaceIndex, setSelectedRaceIndex] = useState<number>(0);
    const [currentRaceId, setCurrentRaceId] = useState<number | undefined>(propRaceId || raceTracks[0].raceId);
    const [highlights, setHighlights] = useState<Highlight[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [powerViolations, setPowerViolations] = useState<PowerViolation[]>([]);

    // Define theme-based colors
    const colors = {
        background: theme === 'dark' ? '#1e1e2f' : '#f5f5f5',
        card: theme === 'dark' ? '#2a2a3c' : '#ffffff',
        text: {
            primary: theme === 'dark' ? '#ffffff' : '#333333',
            secondary: theme === 'dark' ? '#aaaaaa' : '#666666',
        },
        track: {
            base: theme === 'dark' ? '#ffffff' : '#333333',
            highlight: theme === 'dark' ? 'url(#trackGradientDark)' : 'url(#trackGradientLight)',
            centerLine: theme === 'dark' ? 'rgba(0, 0, 0, 0.6)' : 'rgba(255, 255, 255, 0.8)',
        },
        violations: {
            fill: theme === 'dark' ? '#ff5555' : '#ff4444',
            glow: theme === 'dark' ? '#ff3333' : '#ff2222',
        }
    };

    const width = 1000;
    const height = 500;
    const baseTrackWidth = 20;
    const baseYTranslate = 50;

 
    useEffect(() => {
      
        setHighlights([]);
        
        if (!teamId || !currentRaceId) {
            return;
        }
        
        console.log(`Fetching data for Team ${teamId}, Race ${currentRaceId}`);
        const fetchPowerViolations = async () => {
            setLoading(true);
            setError(null);
            
            try {
                // Use the currentRaceId directly from state
                console.log(`Fetching data for Team ${teamId}, Race ${currentRaceId}`);
                const response = await axios.get(`/power-violations/${teamId}/${currentRaceId}`);
                console.log("Power violations data:", response.data);
                setPowerViolations(response.data);
                
                // Convert violations to highlights
                const violationHighlights = processViolationsToHighlights(response.data);
                
                // Only set highlights if there are violations
                if (violationHighlights.length > 0) {
                    setHighlights([
                        ...violationHighlights
                    ]);
                } else {
                    // No highlights when no violations
                    setHighlights([]);
                }
            } catch (err) {
                console.error("Error fetching power violations:", err);
                setError("Failed to load power violation data");
            } finally {
                setLoading(false);
            }
        };
        
        fetchPowerViolations();
    }, [teamId, currentRaceId]);

 
    const processViolationsToHighlights = (violations: PowerViolation[]): Highlight[] => {
        if (!violations || violations.length === 0) {
            return [];
        }
        
        // Sort violations by position
        const sortedViolations = [...violations].sort((a, b) => 
            a.position_percent - b.position_percent
        );
        
        // Merge nearby violations into segments
        const mergedHighlights: Highlight[] = [];
        let currentHighlight: Highlight | null = null;
        
        sortedViolations.forEach(violation => {
            const startPercent = Math.max(0, violation.position_percent - 0.5);
            const endPercent = Math.min(100, violation.position_percent + 0.5);
            
            if (!currentHighlight) {
                currentHighlight = {
                    startPercent,
                    endPercent,
                    color: '#ff4444',
                    label: `Power violations from ${startPercent.toFixed(1)}% to ${endPercent.toFixed(1)}%`
                };
            } else if (startPercent <= currentHighlight.endPercent + 1) {
                // If this violation is close to the current highlight, extend it
                currentHighlight.endPercent = Math.max(currentHighlight.endPercent, endPercent);
                // Update label as needed
            } else {
                // This violation is far from the previous one, create a new segment
                mergedHighlights.push(currentHighlight);
                currentHighlight = {
                    startPercent,
                    endPercent,
                    color: '#ff4444',
                    label: `Power violations from ${startPercent.toFixed(1)}% to ${endPercent.toFixed(1)}%`
                };
            }
        });
        
        // Add the last segment
        if (currentHighlight) {
            mergedHighlights.push(currentHighlight);
        }
        
        return mergedHighlights;
    };

    const trackWidth = selectedRaceIndex === 0 ? baseTrackWidth + 20 : baseTrackWidth;
    const translateX = 100;
    const translateY = selectedRaceIndex === 0 ? baseYTranslate + 150 : 
                       selectedRaceIndex === 1 ? 200 : 
                       baseYTranslate;


    const currentPath = raceTracks[selectedRaceIndex].path;


    // Handle race selection change
    const handleRaceChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const newIndex = parseInt(event.target.value);
        setSelectedRaceIndex(newIndex);
        
  
        setHighlights([]);
        
        const newRaceId = raceTracks[newIndex].raceId;
        setCurrentRaceId(newRaceId);
        console.log(`Race changed to index ${newIndex}, Race ID: ${newRaceId}`);
    };

  
    useEffect(() => {
    
        setHighlights([]);
        setPowerViolations([]);
        
        if (!propRaceId) {
            setCurrentRaceId(raceTracks[0].raceId);
        }
    }, [propRaceId]); // Re-run when propRaceId changes

    // Function to render the start/finish line
    const renderStartFinishLine = () => {
        const currentTrack = raceTracks[selectedRaceIndex];
        const position = currentTrack.startFinishPosition;
        
        // Use custom marker length if provided, otherwise default to 2
        const markerLength = currentTrack.startFinishMarkerLength || 2;
        
        // Use rotated pattern for race 3
        const patternId = currentRaceId === 3 ? "checkerPatternRotated" : "checkerPattern";
        
        return (
            <>
                {/* Checkered start/finish line */}
                <path
                    d={currentPath}
                    fill="none"
                    stroke={`url(#${patternId})`}
                    strokeWidth={trackWidth + 4}
                    strokeLinecap="butt"
                    strokeLinejoin="round"
                    strokeDasharray={`${markerLength} ${100 - markerLength}`}
                    strokeDashoffset={`${position}`}
                    pathLength="100"
                />
            </>
        );
    };

    return (
        <div className="space-y-6">
            <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}>
                <div className="mb-4">
                    <h2 className={`${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'} text-xl font-bold mb-3`}>
                        Race Track Power Usage Map
                    </h2>
                    
                    {/* Display team and race info if available */}
                    {teamId && currentRaceId && (
                        <div className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-2`}>
                            <p>Team ID: {teamId} | Race ID: {currentRaceId}</p>
                        </div>
                    )}
                    
                    {/* Loading state */}
                    {loading && (
                        <div className={`${theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-50 text-blue-600'} p-2 rounded mb-4`}>
                            Loading power violation data...
                        </div>
                    )}
                    
                    {/* Error state */}
                    {error && (
                        <div className={`${theme === 'dark' ? 'bg-red-900 text-red-300' : 'bg-red-50 text-red-600'} p-2 rounded mb-4`}>
                            Error: {error}
                        </div>
                    )}
                    
                    <div className="flex items-center gap-6">
                        {/* Legend indicators */}
                        <div className="flex gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-1 bg-red-500"></div>
                                <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Power Usage Violation
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-1 bg-gray-600"></div>
                                <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Race Track
                                </span>
                            </div>
                        </div>
                        
                        {/* Race selection dropdown */}
                        <div className="w-64">
                            <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mr-2`}>
                                Select Race Circuit
                            </label>
                            <select 
                                value={selectedRaceIndex}
                                onChange={handleRaceChange}
                                className={`block w-full rounded-md ${
                                    theme === 'dark' 
                                        ? 'bg-gray-700 border-gray-600 text-white' 
                                        : 'border-gray-300 text-gray-700'
                                } shadow-sm focus:border-indigo-500 focus:ring-indigo-500`}
                            >
                                {raceTracks.map((track, index) => (
                                    <option key={index} value={index}>{track.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    
                    {/* Race description */}
                    <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} italic mt-2`}>
                        {raceTracks[selectedRaceIndex].description}
                    </p>
                </div>
                
                <svg width={width} height={height} className={`${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'} rounded`}>
                    <defs>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                            <feMerge> 
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                        </filter>
                        
                        {/* Light theme track gradient */}
                        <linearGradient id="trackGradientLight" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#2a2a2a"/>
                            <stop offset="50%" stopColor="#404040"/>
                            <stop offset="100%" stopColor="#2a2a2a"/>
                        </linearGradient>
                        
                        {/* Dark theme track gradient */}
                        <linearGradient id="trackGradientDark" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#e0e0e0"/>
                            <stop offset="50%" stopColor="#ffffff"/>
                            <stop offset="100%" stopColor="#e0e0e0"/>
                        </linearGradient>
                        
                        {/* Checker patterns */}
                        <pattern id="checkerPattern" patternUnits="userSpaceOnUse" width="10" height="10">
                            <rect width="5" height="5" fill={theme === 'dark' ? '#aaa' : 'white'} />
                            <rect x="5" y="0" width="5" height="5" fill="black" />
                            <rect x="0" y="5" width="5" height="5" fill="black" />
                            <rect x="5" y="5" width="5" height="5" fill={theme === 'dark' ? '#aaa' : 'white'} />
                        </pattern>
                        
                        <pattern id="checkerPatternRotated" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(45)">
                            <rect width="7" height="7" fill={theme === 'dark' ? '#aaa' : 'white'} />
                            <rect x="7" y="0" width="7" height="7" fill="black" />
                            <rect x="0" y="7" width="7" height="7" fill="black" />
                            <rect x="7" y="7" width="7" height="7" fill={theme === 'dark' ? '#aaa' : 'white'} />
                        </pattern>
                    </defs>
                    
                    <g transform={`translate(${translateX}, ${translateY})`}>
                        {/* Track base shadow */}
                        <path
                            d={currentPath}
                            fill="none"
                            stroke={colors.track.highlight}
                            strokeWidth={trackWidth + 10}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        
                        {/* Track surface */}
                        <path
                            d={currentPath}
                            fill="none"
                            stroke={colors.track.base}
                            strokeWidth={trackWidth}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        
                        {/* Center line */}
                        <path
                            d={currentPath}
                            fill="none"
                            stroke={colors.track.centerLine}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeDasharray="10,10"
                            opacity="0.6"
                        />
                        
                        {/* Render highlights */}
                        {highlights.map((highlight, index) => {
                            // Calculate dash array as before
                            const pathLength = 100;
                            const startOffset = highlight.startPercent;
                            const sectionLength = highlight.endPercent - highlight.startPercent;
                            
                            const highlightOpacity = '0.3'
                            const glowOpacity = '0.7';
                            
                            return (
                                <g key={index}>
                                    {/* Highlight stroke */}
                                    <path
                                        d={currentPath}
                                        fill="none"
                                        stroke={highlight.color}
                                        strokeWidth={highlight.width || trackWidth + 5}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeDasharray={`${sectionLength} ${pathLength - sectionLength}`}
                                        strokeDashoffset={`${startOffset}`}
                                        pathLength="100"
                                        filter="url(#glow)"
                                        opacity={highlightOpacity}
                                    />
                                    {/* Glow effect*/}
                                    <path
                                        d={currentPath}
                                        fill="none"
                                        stroke={highlight.color}
                                        strokeWidth={(highlight.width || trackWidth + 5)}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeDasharray={`${sectionLength} ${pathLength - sectionLength}`}
                                        strokeDashoffset={`${startOffset}`}
                                        pathLength="100"
                                        opacity={glowOpacity}
                                    />
                                </g>
                            );
                        })}
                        
                        {/* Render start/finish line */}
                        {renderStartFinishLine()}
                    </g>
                </svg>
            </div>
            
            {/* Power violation summary with themed styling */}
            {powerViolations.length > 0 ? (
                <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}>
                    <h3 className={`text-lg font-medium mb-3 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>
                        Power Violation Summary
                    </h3>
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                        Found {powerViolations.length} power violations above the {7.5}W threshold.
                    </p>
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                        Violations have been highlighted on the track map.
                    </p>
                </div>
            ) : (
                <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}>
                    <h3 className={`text-lg font-medium mb-3 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>
                        Power Violation Summary
                    </h3>
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                        No power violations for this race.
                    </p>
                </div>
            )}
        </div>
    );
};

export default RaceEnergyMap;
