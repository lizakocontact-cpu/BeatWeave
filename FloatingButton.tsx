
import React from 'react';
import { SparklesIcon } from './icons';

interface FloatingButtonProps {
  onClick: () => void;
}

const FloatingButton: React.FC<FloatingButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-20 md:bottom-6 right-6 bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold rounded-full shadow-lg hover:opacity-90 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-orange-500 focus:ring-opacity-50 flex items-center justify-center sm:gap-2 w-14 h-14 sm:w-auto sm:h-auto sm:px-6 sm:py-3 z-40"
      aria-label="Surprise Me"
    >
      <SparklesIcon className="w-6 h-6" />
      <span className="hidden sm:inline">Surprise Me!</span>
    </button>
  );
};

export default FloatingButton;