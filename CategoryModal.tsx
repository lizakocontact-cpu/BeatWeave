import React, { useEffect } from 'react';
import { CloseIcon } from './icons';

interface CategoryModalProps {
  categories: string[];
  onSelectCategory: (category: string) => void;
  onClose: () => void;
  currentCategory: string;
}

const CategoryModal: React.FC<CategoryModalProps> = ({ categories, onSelectCategory, onClose, currentCategory }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-t-2xl w-full max-w-lg p-6 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Categories</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-900">
            <CloseIcon className="w-7 h-7" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`p-4 rounded-lg text-center font-semibold transition-colors duration-200 ${
                currentCategory === cat 
                ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-md' 
                : 'bg-slate-100 text-slate-700 hover:bg-orange-100 hover:text-orange-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes slide-up {
          0% { transform: translateY(100%); }
          100% { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default CategoryModal;