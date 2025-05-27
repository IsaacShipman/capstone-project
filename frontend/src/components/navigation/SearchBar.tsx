import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchOption } from '../../types/Types';
import { InputAdornment, TextField, useTheme } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

interface Props {
    options: SearchOption[];
}

const SearchBar: React.FC<Props> = ({ options }) => {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState<number>(-1);
    const navigate = useNavigate();
    const theme = useTheme();

    const filtered = options.filter(opt =>
        opt.label.toLowerCase().includes(query.toLowerCase())
    );

    const handleSelect = (option: SearchOption) => {
        if (option.type === 'event') {
            navigate(`/events/${option.id}`);
        } else if (option.type === 'team') {
            navigate(`/events/${option.eventId}/teams/${option.id}`);
        } else if (option.type === 'race') {
            navigate(`/events/${option.eventId}/races/${option.id}`);
        }
        setQuery('');
        setSelectedIndex(-1);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => Math.min(prev + 1, filtered.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter' && selectedIndex >= 0 && selectedIndex < filtered.length) {
            handleSelect(filtered[selectedIndex]);
        }
    };

    return (
        <div className="relative w-full mb-4">
            <TextField
                fullWidth
                size="small"
                value={query}
                onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search..."
                variant="outlined"
                slotProps={{
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }
                }}
                sx={{
                    backgroundColor: theme.palette.background.paper,
                    borderRadius: 1,
                    input: {
                        color: theme.palette.text.primary,
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.divider,
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                    },
                }}
            />
            {query && (
                <ul className="absolute bg-white dark:bg-neutral-700 text-black dark:text-white w-full max-h-48 overflow-y-auto border border-gray-300 dark:border-gray-700 shadow scroll-container z-10">
                    {filtered.length > 0 ? (
                        filtered.map((opt, idx) => (
                            <li
                                key={idx}
                                onClick={() => handleSelect(opt)}
                                className={`px-2 py-1 text-sm cursor-pointer ${selectedIndex === idx
                                    ? 'bg-gray-300 dark:bg-gray-600'
                                    : 'hover:bg-gray-200 dark:hover:bg-gray-700'
                                    }`}
                            >
                                {opt.eventId && (
                                    <span className="text-gray-500 dark:text-white">
                                        Event ID: {opt.eventId} |{' '}
                                    </span>
                                )}
                                {opt.label}
                            </li>
                        ))
                    ) : (
                        <li className="px-2 py-1 text-sm">No results found</li>
                    )}
                </ul>
            )}
        </div>
    );
};

export default SearchBar;
