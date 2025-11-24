import React, { useEffect } from 'react';
import { CloseIcon } from './icons';

interface InfoModalProps {
  title: string;
  contentHTML: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, contentHTML, onClose }) => {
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
        className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative animate-fade-in-up text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 md:p-8 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold bg-gradient-to-br from-orange-500 to-red-500 bg-clip-text text-transparent">{title}</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-900 transition-colors"
            aria-label="Close modal"
          >
            <CloseIcon className="w-7 h-7" />
          </button>
        </div>
        <div className="p-6 md:p-8 text-slate-600 prose" dangerouslySetInnerHTML={{ __html: contentHTML }} />
      </div>
      <style>{`
          @keyframes fade-in-up {
              0% { opacity: 0; transform: translateY(20px); }
              100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up {
              animation: fade-in-up 0.3s ease-out forwards;
          }
      `}</style>
    </div>
  );
};

export default InfoModal;