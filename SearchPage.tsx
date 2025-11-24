import React, { useMemo } from 'react';
import { Gem } from '../types';
import GemGrid from './GemGrid';
import { SearchIcon } from './icons';

interface SearchPageProps {
  gems: Gem[];
  onViewDetails: (gem: Gem) => void;
  onLike: (id: number) => void;
  onWishlist: (id: number) => void;
  likes: Record<number, boolean>;
  wishlist: Record<number, boolean>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
}

const SearchPage: React.FC<SearchPageProps> = (props) => {
  const { gems, searchQuery, onSearchChange, selectedCategory } = props;

  const displayGems = useMemo(() => {
    if (!searchQuery) {
      // If no search query, show all gems for the selected category.
      // The `gems` prop is already pre-filtered by the parent App component.
      return gems;
    }
    
    const lowercasedQuery = searchQuery.toLowerCase();
    return gems.filter(gem =>
      gem.title.toLowerCase().includes(lowercasedQuery) ||
      gem.description.toLowerCase().includes(lowercasedQuery) ||
      gem.tags.some(tag => tag.toLowerCase().includes(lowercasedQuery))
    );
  }, [gems, searchQuery]);

  return (
    <div className="min-h-screen">
      <div className="md:hidden p-4 sticky top-16 bg-slate-100 z-30 border-b border-slate-200">
        <div className="relative">
            <input
                type="text"
                placeholder="Search gems..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border-2 border-orange-400 rounded-full focus:outline-none focus:border-orange-500 focus:ring-0 transition-colors"
                aria-label="Search gems"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <SearchIcon className="w-5 h-5 text-orange-500" />
            </div>
        </div>
      </div>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {searchQuery ? (
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            Showing {displayGems.length} results for "<span className="bg-gradient-to-br from-orange-500 to-red-500 bg-clip-text text-transparent">{searchQuery}</span>"
          </h1>
        ) : (
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            {selectedCategory === 'All' ? 'All Gems' : `${selectedCategory} Gems`}
          </h1>
        )}
      </div>
      <GemGrid {...props} gems={displayGems} />
    </div>
  );
};

export default SearchPage;