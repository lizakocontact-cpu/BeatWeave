import React, { useEffect } from 'react';
import { Gem } from '../types';
import { CloseIcon, ExternalLinkIcon, SparklesIcon, ArrowRightIcon } from './icons';

interface SurpriseModalProps {
  gem: Gem;
  onClose: () => void;
  onNext: () => void;
}

const SurpriseModal: React.FC<SurpriseModalProps> = ({ gem, onClose, onNext }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-2xl w-full max-w-md relative animate-surprise-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 text-center">
            <div className="flex justify-center mb-4">
                <div className="p-3 bg-orange-500/20 rounded-full">
                    <SparklesIcon className="w-10 h-10 text-orange-500" />
                </div>
            </div>
          <h2 className="text-2xl font-bold bg-gradient-to-br from-orange-500 to-red-500 bg-clip-text text-transparent mb-2">{gem.title}</h2>
          <p className="text-slate-600 mb-6">{gem.description}</p>
        </div>
        
        <img src={gem.imageUrl} alt={gem.title} className="w-full h-56 object-cover" />
        
        <div className="p-6 flex flex-col gap-3">
          <a
            href={gem.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-3 px-6 rounded-full hover:opacity-90 transition-opacity duration-300 flex items-center justify-center gap-2"
          >
            Visit Site <ExternalLinkIcon className="w-5 h-5" />
          </a>
           <button
            onClick={onNext}
            className="w-full bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-full hover:bg-slate-300 transition-colors duration-300 flex items-center justify-center gap-2"
          >
            Next Surprise <ArrowRightIcon className="w-5 h-5" />
          </button>
        </div>
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-slate-500 hover:text-slate-900 transition-colors"
          aria-label="Close modal"
        >
          <CloseIcon className="w-7 h-7" />
        </button>
      </div>
       <style>{`
          @keyframes surprise-pop {
              0% { opacity: 0; transform: scale(0.8); }
              100% { opacity: 1; transform: scale(1); }
          }
          .animate-surprise-pop {
              animation: surprise-pop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          }
      `}</style>
    </div>
  );
};

export default SurpriseModal;