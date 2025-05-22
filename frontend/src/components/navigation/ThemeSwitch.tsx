import React, { useEffect, useState } from 'react';
import { useThemeMode } from '../../contexts/ThemeContext';

const ThemeSwitch = () => {
    const { theme, toggleTheme } = useThemeMode();
    const isDark = theme === 'dark';
    return (
        <label className="flex items-center cursor-pointer ml-4">
            <input
                type="checkbox"
                checked={isDark}
                onChange={() => toggleTheme()}
                className="sr-only"
            />
            <div className="w-10 h-5 bg-gray-300 rounded-full relative transition-colors dark:bg-gray-700">
                <div
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform duration-200
                        ${isDark ? 'translate-x-5 bg-blue-400' : 'translate-x-0 bg-white'}`}
                />
            </div>
            <span className="ml-3 text-white text-sm">{isDark ? 'Dark Mode' : 'Light Mode'}</span>
        </label>
    );
};

export default ThemeSwitch;
