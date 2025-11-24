import React from 'react';
import { Gem } from '../types';
import { HeartIcon, ShareIcon, BookmarkIcon, ChatBubbleIcon } from './icons';

interface GemCardProps {
  gem: Gem;
  onViewDetails: (gem: Gem) => void;
  onLike: (id: number) => void;
  onWishlist: (id: number) => void;
  isLiked: boolean;
  isWishlisted: boolean;
}

const GemCard: React.FC<GemCardProps> = ({ gem, onViewDetails, onLike, onWishlist, isLiked, isWishlisted }) => {
  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLike(gem.id);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onWishlist(gem.id);
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(gem.websiteUrl);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-slate-200/80 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative cursor-pointer" onClick={() => onViewDetails(gem)}>
        <img src={gem.imageUrl} alt={gem.title} className="w-full h-48 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button 
            onClick={handleWishlistClick} 
            className="p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors" 
            aria-label="Add to wishlist"
          >
            <BookmarkIcon isWishlisted={isWishlisted} className={`w-5 h-5 transition-colors ${isWishlisted ? 'text-orange-500' : 'text-white'}`} />
          </button>
           <button 
            onClick={handleShareClick} 
            className="p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors" 
            aria-label="Share"
          >
            <ShareIcon className="w-5 h-5" />
          </button>
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); onViewDetails(gem); }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-orange-500 to-red-500 text-white px-4 py-2 rounded-full font-semibold text-sm opacity-0 group-hover:opacity-100 transition-all duration-300 scale-90 group-hover:scale-100 hover:opacity-90"
        >
          View More
        </button>
      </div>
      <div className="px-4 pt-2 pb-4 md:p-4 flex-grow flex flex-col">
        <h3 className="font-bold text-lg text-slate-800 truncate" title={gem.title}>{gem.title}</h3>
        <p className="text-slate-500 text-sm mt-1 flex-grow" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          {gem.description.length > 20 ? `${gem.description.substring(0, 20)}...` : gem.description}
        </p>
      </div>
      <div className="px-2 pt-2 pb-3 md:px-2 md:py-3 bg-slate-50 border-t border-slate-200/80 flex justify-between items-center">
        <div className="flex items-center gap-3 text-slate-500">
          <button onClick={handleLikeClick} className="flex items-center gap-1 group/icon" aria-label="Like">
            <HeartIcon isLiked={isLiked} className={`w-5 h-5 transition-colors ${isLiked ? 'text-red-500' : 'text-slate-400 group-hover/icon:text-red-500'}`} />
            <span className="text-sm font-medium">{gem.likeCount + (isLiked ? 1 : 0)}</span>
          </button>
          <button onClick={() => onViewDetails(gem)} className="flex items-center gap-1 group/icon" aria-label="Comments">
             <ChatBubbleIcon className="w-5 h-5 text-slate-400 group-hover/icon:text-orange-500" />
            <span className="text-sm font-medium">{gem.comments.length}</span>
          </button>
        </div>
        <a
          href={gem.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="bg-gradient-to-br from-orange-500 to-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full hover:opacity-90 transition-opacity"
          aria-label={`Visit ${gem.title} website`}
        >
          Visit
        </a>
      </div>
    </div>
  );
};

export default GemCard;