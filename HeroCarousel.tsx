import React, { useState, useEffect } from 'react';
import { Banner } from '../types';
import { ExternalLinkIcon } from './icons';

interface HeroCarouselProps {
  banners: Banner[];
}

const HeroCarousel: React.FC<HeroCarouselProps> = ({ banners }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [banners]);

  if (banners.length === 0) {
      return (
         <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            <div className="relative w-full h-64 md:h-80 lg:h-96 flex items-center justify-center bg-slate-200 rounded-xl shadow-lg border border-slate-300">
                <p className="text-slate-500 font-semibold">No banners available.</p>
            </div>
        </div>
      )
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="relative w-full h-64 md:h-80 lg:h-96 overflow-hidden rounded-xl shadow-lg border border-slate-200">
        {banners.map((banner, index) => (
          <div
            key={index}
            className={`absolute top-0 left-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img src={banner.img} alt={banner.text} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/70 to-red-500/70 flex items-center justify-center p-4">
              <div className="text-center">
                <h2 className="text-3xl md:text-5xl font-extrabold text-white text-center drop-shadow-lg px-4">
                  {banner.text}
                </h2>
                {banner.visitUrl && (
                    <a
                        href={banner.visitUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-2 bg-white/90 text-orange-600 font-bold py-2 px-6 rounded-full hover:bg-white transition-colors text-lg"
                    >
                       Visit Site <ExternalLinkIcon className="w-5 h-5"/>
                    </a>
                )}
              </div>
            </div>
          </div>
        ))}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'bg-orange-500 scale-125' : 'bg-white/50'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroCarousel;