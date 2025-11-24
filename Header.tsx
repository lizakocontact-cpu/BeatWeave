import React, { useState, useRef, useEffect } from 'react';
import { Page } from '../types';
import { SearchIcon, UserIcon, ChevronDownIcon } from './icons';

interface HeaderProps {
  onNavigate: (page: Page) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  categories: string[];
  currentPage: Page;
  openModal: (view: 'help' | 'privacy') => void;
  isAdmin: boolean;
  onAdminLogout: () => void;
  onAdminLoginClick: () => void;
}

const Header: React.FC<HeaderProps> = ({
  onNavigate,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
  currentPage,
  openModal,
  isAdmin,
  onAdminLogout,
  onAdminLoginClick,
}) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // FIX: Corrected a typo from `profileMenu.current` to `profileMenuRef.current`.
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearchFocus = () => {
    if (currentPage !== 'search') {
      onNavigate('search');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange(e.target.value);
    if (currentPage !== 'search') {
      onNavigate('search');
    }
  };

  const handleCategorySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onCategoryChange(e.target.value);
    if (currentPage !== 'search') {
        onNavigate('search');
    }
  }

  const navigateAndCloseMenu = (page: Page) => {
    onNavigate(page);
    setIsProfileMenuOpen(false);
  }

  const openModalAndCloseMenu = (view: 'help' | 'privacy') => {
    openModal(view);
    setIsProfileMenuOpen(false);
  }

  const handleAdminLoginAndCloseMenu = () => {
      onAdminLoginClick();
      setIsProfileMenuOpen(false);
  }
  
  const handleAdminLogoutAndCloseMenu = () => {
      onAdminLogout();
      setIsProfileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 left-0 right-0 bg-white/80 backdrop-blur-md shadow-sm z-50 border-b border-slate-200/80">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="text-2xl font-bold cursor-pointer bg-gradient-to-br from-orange-500 to-red-500 bg-clip-text text-transparent"
            onClick={() => onNavigate('home')}
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            Hidnweb
          </div>

          {/* Desktop Search & Category */}
          <div className="hidden md:flex items-center gap-4 flex-1 justify-center">
            <div className="relative max-w-md w-full">
               <div className="absolute left-0 top-0 bottom-0 flex items-center">
                <select
                  value={selectedCategory}
                  onChange={handleCategorySelect}
                  className="appearance-none h-full border-2 rounded-l-full py-2 pl-4 pr-10 font-semibold focus:outline-none cursor-pointer transition-all duration-300 bg-gradient-to-br from-orange-500 to-red-500 text-white border-transparent focus:ring-2 focus:ring-orange-300"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat} className="bg-white text-slate-800">{cat}</option>
                  ))}
                </select>
                <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none transition-colors text-white/80" />
              </div>
              <input
                type="text"
                placeholder="Search gems..."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={handleSearchFocus}
                className="w-full pl-[140px] pr-12 py-2 bg-slate-100 border-2 border-slate-100 rounded-full focus:outline-none focus:border-orange-500 focus:bg-white focus:ring-0 transition-colors"
              />
               <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                 <button className="p-2 rounded-full text-orange-500 hover:bg-orange-100 focus:outline-none transition-colors" aria-label="Search">
                    <SearchIcon className="w-5 h-5" />
                 </button>
              </div>
            </div>
          </div>


          {/* Mobile Icons & Desktop Profile */}
          <div className="flex items-center gap-2">
            {currentPage === 'profile' && (
              <button className="md:hidden text-slate-600 p-2 rounded-full hover:bg-slate-100" onClick={() => onNavigate('search')} aria-label="Search">
                <SearchIcon className="w-6 h-6" />
              </button>
            )}

            {/* Profile Icon and Dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 hover:bg-orange-200 transition-colors"
                aria-label="Profile menu"
              >
                <UserIcon className="w-6 h-6" />
              </button>
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-slate-200 animate-fade-in-down">
                  <button onClick={() => navigateAndCloseMenu('profile')} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">My Saves</button>
                  {isAdmin && (
                    <>
                        <div className="border-t border-slate-200 my-1"></div>
                        <button onClick={() => navigateAndCloseMenu('admin')} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 font-semibold">Admin Dashboard</button>
                    </>
                  )}
                  <div className="border-t border-slate-200 my-1"></div>
                  <button onClick={() => openModalAndCloseMenu('help')} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Help</button>
                  <button onClick={() => openModalAndCloseMenu('privacy')} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Privacy Policy</button>
                  <div className="border-t border-slate-200 my-1"></div>
                  <button onClick={() => alert('Sign Up functionality coming soon!')} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Sign Up / Login</button>
                  {isAdmin ? (
                    <button onClick={handleAdminLogoutAndCloseMenu} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Logout Admin</button>
                  ) : (
                    <button onClick={handleAdminLoginAndCloseMenu} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Login as Admin</button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-down {
          0% { opacity: 0; transform: translateY(-10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-down {
          animation: fade-in-down 0.2s ease-out forwards;
        }
      `}</style>
    </header>
  );
};

export default Header;