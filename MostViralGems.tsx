import React from 'react';
import { Gem } from '../types';
import { ExternalLinkIcon } from './icons';

interface MostViralGemsProps {
  gems: Gem[];
  openModal: (view: 'gemDetail', gem: Gem) => void;
  title: string;
  sectionClassName?: string;
}

const ViralGemCard: React.FC<{ gem: Gem; openModal: (view: 'gemDetail', gem: Gem) => void }> = ({ gem, openModal }) => (
    <div className="flex-shrink-0 w-80 md:w-96 h-48 rounded-lg overflow-hidden relative group">
        <img src={gem.imageUrl} alt={gem.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 flex flex-col justify-end">
            <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">🔥 Most Viral</span>
            <h3 className="text-xl font-bold text-white drop-shadow-md">{gem.title}</h3>
            <div className="flex gap-2 mt-2">
                <button 
                    onClick={() => openModal('gemDetail', gem)}
                    className="bg-slate-100 text-slate-900 px-3 py-1 text-sm font-semibold rounded-full hover:bg-slate-200 transition-colors"
                >
                    View Details
                </button>
                <a 
                    href={gem.websiteUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-gradient-to-br from-orange-500 to-red-500 text-white px-3 py-1 text-sm font-semibold rounded-full hover:opacity-90 transition-opacity flex items-center gap-1"
                >
                    Visit <ExternalLinkIcon className="w-4 h-4" />
                </a>
            </div>
        </div>
    </div>
);


const MostViralGems: React.FC<MostViralGemsProps> = ({ gems, openModal, title, sectionClassName = "bg-slate-50 border-y border-slate-200" }) => {
  return (
    <section className={`py-8 md:py-12 ${sectionClassName}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold mb-6 bg-gradient-to-br from-orange-500 to-red-500 bg-clip-text text-transparent">{title}</h2>
        <div className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
          {gems.map(gem => (
            <ViralGemCard key={gem.id} gem={gem} openModal={openModal} />
          ))}
           <div className="flex-shrink-0 w-4"></div>
        </div>
      </div>
    </section>
  );
};

export default MostViralGems;