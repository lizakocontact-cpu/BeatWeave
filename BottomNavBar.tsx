import React from 'react';
import { Page } from '../types';
import { HomeIcon, SearchIcon, SquaresIcon, BookmarkIcon } from './icons';

interface BottomNavBarProps {
    currentPage: Page;
    onNavigate: (page: Page) => void;
    onCategoryClick: () => void;
}

const NavButton: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
    const colorClass = isActive ? 'text-orange-500' : 'text-slate-500 hover:text-orange-500';

    return (
        <button 
            onClick={onClick} 
            className={`flex flex-col items-center justify-center w-full pt-1 pb-1 transition-colors duration-200 ${colorClass}`}
        >
            {icon}
            <span className="text-xs font-medium">{label}</span>
        </button>
    );
};

const BottomNavBar: React.FC<BottomNavBarProps> = ({ currentPage, onNavigate, onCategoryClick }) => {
    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-slate-200 z-40 md:hidden">
            <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
                <NavButton 
                    label="Home"
                    icon={<HomeIcon className="w-6 h-6 mb-1" />}
                    isActive={currentPage === 'home'}
                    onClick={() => onNavigate('home')}
                />
                 <NavButton 
                    label="Search"
                    icon={<SearchIcon className="w-6 h-6 mb-1" />}
                    isActive={currentPage === 'search'}
                    onClick={() => onNavigate('search')}
                />
                 <NavButton 
                    label="Categories"
                    icon={<SquaresIcon className="w-6 h-6 mb-1" />}
                    isActive={false} // This button doesn't represent a page, it opens a modal
                    onClick={onCategoryClick}
                />
                 <NavButton 
                    label="Saved"
                    icon={<BookmarkIcon isWishlisted={currentPage === 'profile'} className="w-6 h-6 mb-1" />}
                    isActive={currentPage === 'profile'}
                    onClick={() => onNavigate('profile')}
                />
            </div>
        </nav>
    );
};

export default BottomNavBar;