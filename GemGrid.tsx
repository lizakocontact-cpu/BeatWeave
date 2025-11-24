

import React from 'react';
import { Gem } from '../types';
import GemCard from './GemCard';

interface GemGridProps {
  gems: Gem[];
  onViewDetails: (gem: Gem) => void;
  onLike: (id: number) => void;
  onWishlist: (id: number) => void;
  likes: Record<number, boolean>;
  wishlist: Record<number, boolean>;
  title?: string;
}

const GemGrid: React.FC<GemGridProps> = ({ gems, onViewDetails, onLike, onWishlist, likes, wishlist, title }) => {
  return (
    <section className="pt-4 md:pt-6 pb-12 md:pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {title && <h2 className="text-3xl font-bold mb-8">{title}</h2>}
        {gems.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
            {gems.map(gem => (
              <GemCard
                key={gem.id}
                gem={gem}
                onViewDetails={onViewDetails}
                onLike={onLike}
                onWishlist={onWishlist}
                isLiked={!!likes[gem.id]}
                isWishlisted={!!wishlist[gem.id]}
              />
            ))}
          </div>
        ) : (
           <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-lg">
                <h3 className="text-xl font-semibold text-slate-500">No Gems Found</h3>
                <p className="text-slate-600 mt-2">Try adjusting your search or category filters.</p>
            </div>
        )}
      </div>
    </section>
  );
};

export default GemGrid;