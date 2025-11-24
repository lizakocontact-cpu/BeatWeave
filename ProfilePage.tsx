
import React, { useState, useEffect, useRef } from 'react';
import { Gem } from '../types';
import { HeartIcon, ChatBubbleIcon } from './icons';

interface ProfilePageProps {
    wishlistedGems: Gem[];
    openModal: (view: 'gemDetail', gem: Gem) => void;
    likes: Record<number, boolean>;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ wishlistedGems, openModal, likes }) => {
    const [username, setUsername] = useState('GemHunter');
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState('GemHunter');
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const storedUsername = localStorage.getItem('hidnwebUsername');
        if (storedUsername) {
            setUsername(storedUsername);
            setEditValue(storedUsername);
        }
        const storedImage = localStorage.getItem('hidnwebProfileImage');
        if (storedImage) {
            setProfileImage(storedImage);
        }
    }, []);

    const validateUsername = (name: string): string | null => {
        const RESERVED_USERNAMES = ['admin', 'root', 'support', 'system', 'help', 'api', 'login', 'logout', 'user', 'profile', 'hiddenweb', 'hidden'];

        if (name.length < 3 || name.length > 20) {
            return "Username must be 3-20 characters long.";
        }
        if (!/^[a-zA-Z0-9._]+$/.test(name)) {
            return "Only letters, numbers, dots (.), and underscores (_) are allowed.";
        }
        if (name.startsWith('.') || name.startsWith('_')) {
            return "Cannot start with a dot or underscore.";
        }
        if (name.endsWith('.') || name.endsWith('_')) {
            return "Cannot end with a dot or underscore.";
        }
        if (/\.{2,}|_{2,}/.test(name)) {
            return "Cannot have consecutive dots or underscores.";
        }
        if (RESERVED_USERNAMES.includes(name.toLowerCase())) {
            return "This username is reserved. Please choose another.";
        }
        return null;
    };

    const handleEditValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEditValue(e.target.value);
        if (error) {
            setError(null);
        }
    };

    const saveUsername = () => {
        const validationError = validateUsername(editValue);
        if (validationError) {
            setError(validationError);
            return;
        }
        
        const finalUsername = editValue.toLowerCase();
        setUsername(finalUsername);
        localStorage.setItem('hidnwebUsername', finalUsername);
        setIsEditing(false);
        setError(null);
    };
    
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const validationError = validateUsername(editValue);
            if (!validationError) {
                 saveUsername();
            }
        }
    }

    const handleEditClick = () => {
        setEditValue(username);
        setError(null);
        setIsEditing(true);
    };

    const handleCancelClick = () => {
        setIsEditing(false);
        setError(null);
        setEditValue(username);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file.');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            setProfileImage(base64String);
            localStorage.setItem('hidnwebProfileImage', base64String);
        };
        reader.readAsDataURL(file);
    };

    const handleProfileImageClick = () => {
        fileInputRef.current?.click();
    };

    const isSaveDisabled = !!validateUsername(editValue) && editValue !== username;


    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
            <div className="flex flex-col sm:flex-row items-center gap-4 mb-10">
                <div className="relative group cursor-pointer" onClick={handleProfileImageClick}>
                    <img 
                        src={profileImage || `https://i.pravatar.cc/150?u=${username}`} 
                        alt="User avatar" 
                        className="w-24 h-24 rounded-full border-4 border-orange-500 object-cover"
                    />
                    <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                        </svg>
                    </div>
                     <input 
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        accept="image/*"
                        className="hidden"
                    />
                </div>
                <div className="flex-grow">
                    {isEditing ? (
                         <div className="flex flex-col items-start gap-2 w-full max-w-sm">
                            <label htmlFor="username-input" className="sr-only">Username</label>
                            <input 
                                id="username-input"
                                type="text"
                                value={editValue}
                                onChange={handleEditValueChange}
                                onKeyPress={handleKeyPress}
                                className={`bg-slate-100 text-xl sm:text-2xl font-bold p-2 rounded-md focus:outline-none w-full ${error ? 'ring-2 ring-red-500' : 'focus:ring-2 focus:ring-orange-500'}`}
                                autoFocus
                            />
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={saveUsername} 
                                    disabled={!!validateUsername(editValue)}
                                    className="bg-gradient-to-br from-orange-500 to-red-500 text-white px-4 py-1.5 rounded-md text-sm font-semibold hover:opacity-90 transition-opacity disabled:bg-slate-400 disabled:bg-gradient-none disabled:cursor-not-allowed"
                                >
                                    Save
                                </button>
                                <button 
                                    onClick={handleCancelClick} 
                                    className="bg-slate-200 text-slate-700 px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-slate-300 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                            {error && <p className="text-red-500 text-sm font-semibold mt-1">{error}</p>}
                         </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold">{username}</h1>
                            <button onClick={handleEditClick} className="text-slate-500 hover:text-orange-500" aria-label="Edit username">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                </svg>
                            </button>
                        </div>
                    )}
                    <p className="text-slate-500">Discoverer of Digital Diamonds</p>
                </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-lg">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-br from-orange-500 to-red-500 bg-clip-text text-transparent">My Wishlist ({wishlistedGems.length})</h2>
                {wishlistedGems.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {wishlistedGems.map(gem => (
                             <div key={gem.id} className="bg-white rounded-lg p-4 flex flex-col group cursor-pointer border border-slate-200 hover:border-orange-500 transition-colors" onClick={() => openModal('gemDetail', gem)}>
                                <div className="flex items-center gap-4 flex-grow">
                                    <img src={gem.imageUrl} alt={gem.title} className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
                                    <div className="overflow-hidden">
                                        <h3 className="font-bold truncate group-hover:text-orange-600 transition-colors">{gem.title}</h3>
                                        <p className="text-sm text-slate-500 truncate">{gem.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-start gap-6 text-xs text-slate-500 border-t border-slate-100 pt-3">
                                    <div className="flex flex-col items-center">
                                        <HeartIcon isLiked={!!likes[gem.id]} className={`w-5 h-5 ${!!likes[gem.id] ? 'text-red-500' : 'text-slate-400'}`} />
                                        <span className="mt-1 font-semibold">{gem.likeCount + (!!likes[gem.id] ? 1 : 0)}</span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <ChatBubbleIcon className="w-5 h-5 text-slate-400" />
                                        <span className="mt-1 font-semibold">{gem.comments.length}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-lg">
                        <h3 className="text-xl font-semibold text-slate-500">Your wishlist is empty.</h3>
                        <p className="text-slate-600 mt-2">Start discovering and save your favorite gems!</p>
                    </div>
                )}
            </div>
             <div className="mt-8 bg-slate-50 p-6 rounded-lg">
                <p className="text-slate-500">This is a demo. All likes, saves, and comments are stored in your browser's local storage.</p>
            </div>
        </div>
    );
};

export default ProfilePage;