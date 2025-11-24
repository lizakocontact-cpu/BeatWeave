// FIX: Implemented the GemDetailModal component, which was previously missing.
import React, { useEffect, useState } from 'react';
import { Gem } from '../types';
import {
  CloseIcon,
  ExternalLinkIcon,
  HeartIcon,
  ShareIcon,
  BookmarkIcon,
  ChatBubbleIcon,
} from './icons';

interface GemDetailModalProps {
  gem: Gem;
  onClose: () => void;
  onLike: (id: number) => void;
  onWishlist: (id: number) => void;
  onAddComment: (gemId: number, text: string) => void;
  isLiked: boolean;
  isWishlisted: boolean;
}

const GemDetailModal: React.FC<GemDetailModalProps> = ({
  gem,
  onClose,
  onLike,
  onWishlist,
  onAddComment,
  isLiked,
  isWishlisted,
}) => {
  const [newComment, setNewComment] = useState('');
  
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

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

  const handlePostComment = () => {
    if (!newComment.trim()) return;
    onAddComment(gem.id, newComment);
    setNewComment('');
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-4 md:p-6 border-b border-slate-200 flex justify-between items-start gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-br from-orange-500 to-red-500 bg-clip-text text-transparent">{gem.title}</h2>
            <p className="text-slate-500 mt-1">{gem.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-800 transition-colors flex-shrink-0"
            aria-label="Close modal"
          >
            <CloseIcon className="w-8 h-8" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <img
              src={gem.imageUrl.replace('400/300', '800/600')} // Get a larger image
              alt={gem.title}
              className="w-full h-auto object-cover rounded-lg mb-4 border border-slate-200"
            />
            <h3 className="text-xl font-bold mb-2 text-slate-800">About this Gem</h3>
            <p className="text-slate-600 leading-relaxed" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {gem.longDescription}
            </p>
          </div>

          <aside className="md:col-span-1 flex flex-col gap-4">
            <a
              href={gem.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity duration-300 flex items-center justify-center gap-2 text-lg"
            >
              Visit Site <ExternalLinkIcon className="w-5 h-5" />
            </a>

            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="grid grid-cols-3 gap-2 text-center">
                    <button onClick={handleLikeClick} className="flex flex-col items-center justify-center p-2 rounded-md hover:bg-slate-200 transition-colors">
                        <HeartIcon isLiked={isLiked} className={`w-7 h-7 mb-1 ${isLiked ? 'text-red-500' : 'text-slate-500'}`} />
                        <span className="text-sm font-semibold text-slate-700">{gem.likeCount + (isLiked ? 1 : 0)}</span>
                    </button>
                    <button onClick={handleWishlistClick} className="flex flex-col items-center justify-center p-2 rounded-md hover:bg-slate-200 transition-colors">
                        <BookmarkIcon isWishlisted={isWishlisted} className={`w-7 h-7 mb-1 ${isWishlisted ? 'text-orange-500' : 'text-slate-500'}`} />
                         <span className="text-sm font-semibold text-slate-700">Save</span>
                    </button>
                     <button onClick={handleShareClick} className="flex flex-col items-center justify-center p-2 rounded-md hover:bg-slate-200 transition-colors">
                        <ShareIcon className="w-7 h-7 mb-1 text-slate-500" />
                        <span className="text-sm font-semibold text-slate-700">Share</span>
                    </button>
                </div>
            </div>

            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <h4 className="font-bold text-slate-800 mb-2">Tags</h4>
              <div className="flex flex-wrap gap-2">
                {gem.tags.map(tag => (
                  <span key={tag} className="bg-orange-100 text-orange-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                    <ChatBubbleIcon className="w-5 h-5 text-slate-500"/>
                    Comments ({gem.comments.length})
                </h4>
                <div className="space-y-3 max-h-40 overflow-y-auto pr-2 mb-4">
                    {gem.comments.length > 0 ? (
                        gem.comments.map(comment => (
                            <div key={comment.id}>
                                <p className="font-semibold text-sm text-slate-700">{comment.user}</p>
                                <p className="text-sm text-slate-600">{comment.text}</p>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-slate-500">No comments yet. Be the first!</p>
                    )}
                </div>
                <div className="pt-4 border-t border-slate-200">
                    <textarea
                        className="w-full p-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                        rows={3}
                        placeholder="Share your thoughts..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                    />
                    <button
                        onClick={handlePostComment}
                        disabled={!newComment.trim()}
                        className="mt-2 w-full bg-gradient-to-br from-orange-500 to-red-500 text-white font-semibold px-4 py-2 rounded-md hover:opacity-90 transition-opacity disabled:bg-slate-400 disabled:bg-gradient-none disabled:cursor-not-allowed"
                    >
                        Post Comment
                    </button>
                </div>
            </div>

          </aside>
        </main>
      </div>
       <style>{`
          @keyframes fade-in-up {
              0% { opacity: 0; transform: translateY(20px) scale(0.98); }
              100% { opacity: 1; transform: translateY(0) scale(1); }
          }
          .animate-fade-in-up {
              animation: fade-in-up 0.3s ease-out forwards;
          }
      `}</style>
    </div>
  );
};

export default GemDetailModal;