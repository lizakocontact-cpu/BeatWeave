import React, { useState, useMemo, FC, useEffect } from 'react';
import { Gem, Banner, HomepageSectionConfig } from '../types';
import { CloseIcon, HeartIcon, SearchIcon } from './icons';

// New Admin Login Modal Component
interface AdminLoginModalProps {
  onClose: () => void;
  onLogin: (password: string) => boolean; // Returns true on success, false on failure
}

export const AdminLoginModal: FC<AdminLoginModalProps> = ({ onClose, onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = onLogin(password);
    if (!success) {
      setError('Incorrect password. Please try again.');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-2xl w-full max-w-sm relative animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Admin Login</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800">
            <CloseIcon className="w-6 h-6" />
          </button>
        </header>
        <form onSubmit={handleSubmit} className="p-6">
          <label htmlFor="admin-password" className="font-semibold text-slate-600 block mb-2">Password</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full p-2 border rounded-md focus:outline-none focus:ring-2 ${error ? 'border-red-500 ring-red-200' : 'border-slate-300 focus:ring-orange-500'}`}
            required
            autoFocus
          />
          {error && <p className="text-red-500 text-sm mt-2 font-semibold">{error}</p>}
          <button
            type="submit"
            className="mt-6 w-full bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity"
          >
            Login
          </button>
        </form>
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

type AdminTab = 'Analytics' | 'Web Posts' | 'Homepage Sections' | 'Categories' | 'Banners' | 'Export Data';

interface AdminPageProps {
  gems: Gem[];
  categories: string[];
  banners: Banner[];
  homepageSections: HomepageSectionConfig[];
  onAddPost: (gemData: Omit<Gem, 'id' | 'likeCount' | 'comments'>) => void;
  onUpdatePost: (gem: Gem) => void;
  onDeletePost: (id: number) => void;
  onUpdateCategories: (categories: string[]) => void;
  onUpdateBanners: (banners: Banner[]) => void;
  onUpdateHomepageSections: (sections: HomepageSectionConfig[]) => void;
}

const DEFAULT_POST: Omit<Gem, 'id' | 'likeCount' | 'comments'> = {
    title: '',
    description: '',
    longDescription: '',
    imageUrl: '',
    websiteUrl: '',
    category: '',
    tags: [],
    isWeeklyPick: false,
    homepageSectionIds: [],
};

const DEFAULT_BANNER: Banner = {
    text: '',
    img: '',
    visitUrl: '',
};

// New Analytics Dashboard Component
const AnalyticsDashboard: FC<{ gems: Gem[] }> = ({ gems }) => {
    const {
        totalLikes,
        totalComments,
        avgLikesPerPost,
        topLikedPosts,
        topCommentedPosts,
        categoryDistribution
    } = useMemo(() => {
        const totalLikes = gems.reduce((sum: number, gem) => sum + gem.likeCount, 0);
        const totalComments = gems.reduce((sum: number, gem) => sum + gem.comments.length, 0);
        const avgLikesPerPost = gems.length > 0 ? (totalLikes / gems.length).toFixed(1) : '0';
        
        const topLikedPosts = [...gems].sort((a, b) => b.likeCount - a.likeCount).slice(0, 5);
        const topCommentedPosts = [...gems].sort((a, b) => b.comments.length - a.comments.length).slice(0, 5);
        
        // FIX: Explicitly typed the accumulator and initial value of `reduce` to ensure
        // `categoryDistribution` has the correct type `Record<string, number>`, resolving downstream errors.
        const categoryDistribution = gems.reduce((acc: Record<string, number>, gem) => {
            const category = gem.category || 'Uncategorized';
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return { totalLikes, totalComments, avgLikesPerPost, topLikedPosts, topCommentedPosts, categoryDistribution };
    }, [gems]);

    const maxCategoryCount = Math.max(...Object.values(categoryDistribution), 0);
    
    return (
        <div className="space-y-8">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <p className="text-slate-500 text-sm font-medium">Total Posts</p>
                    <p className="text-3xl font-bold text-slate-800">{gems.length}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <p className="text-slate-500 text-sm font-medium">Total Likes</p>
                    <p className="text-3xl font-bold text-slate-800">{totalLikes.toLocaleString()}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <p className="text-slate-500 text-sm font-medium">Total Comments</p>
                    <p className="text-3xl font-bold text-slate-800">{totalComments.toLocaleString()}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <p className="text-slate-500 text-sm font-medium">Avg. Likes / Post</p>
                    <p className="text-3xl font-bold text-slate-800">{avgLikesPerPost}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Liked Posts */}
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <h3 className="font-bold text-lg mb-4">Top 5 Most Liked Posts</h3>
                    <ul className="space-y-3">
                        {topLikedPosts.map(gem => (
                             <li key={gem.id} className="flex items-center justify-between">
                                <span className="font-medium text-slate-700 truncate pr-4">{gem.title}</span>
                                <span className="text-slate-500 font-semibold">{gem.likeCount.toLocaleString()} Likes</span>
                            </li>
                        ))}
                    </ul>
                </div>
                 {/* Top Commented Posts */}
                 <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <h3 className="font-bold text-lg mb-4">Top 5 Most Commented Posts</h3>
                    <ul className="space-y-3">
                        {topCommentedPosts.map(gem => (
                             <li key={gem.id} className="flex items-center justify-between">
                                <span className="font-medium text-slate-700 truncate pr-4">{gem.title}</span>
                                <span className="text-slate-500 font-semibold">{gem.comments.length} Comments</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
             <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                <h3 className="font-bold text-lg mb-4">Post Distribution by Category</h3>
                <div className="space-y-4">
                    {Object.entries(categoryDistribution).sort(([,a],[,b]) => b - a).map(([category, count]) => (
                        <div key={category}>
                            <div className="flex justify-between text-sm font-medium text-slate-600 mb-1">
                                <span>{category}</span>
                                <span>{count}</span>
                            </div>
                            <div className="bg-slate-200 rounded-full h-2.5">
                                <div className="bg-orange-500 h-2.5 rounded-full" style={{ width: `${(count / maxCategoryCount) * 100}%` }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


const AdminPage: FC<AdminPageProps> = (props) => {
    const [activeTab, setActiveTab] = useState<AdminTab>('Analytics');

    const tabs: AdminTab[] = ['Analytics', 'Web Posts', 'Homepage Sections', 'Categories', 'Banners', 'Export Data'];

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
            <h1 className="text-4xl font-bold mb-8 bg-gradient-to-br from-orange-500 to-red-500 bg-clip-text text-transparent">Admin Dashboard</h1>
            <div className="border-b border-slate-200 mb-6">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`${
                                activeTab === tab
                                    ? 'border-orange-500 text-orange-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>
            
            <div>
                {activeTab === 'Analytics' && <AnalyticsDashboard gems={props.gems} />}
                {activeTab === 'Web Posts' && <WebPostManager 
                    gems={props.gems}
                    categories={props.categories}
                    homepageSections={props.homepageSections}
                    onAddPost={props.onAddPost}
                    onUpdatePost={props.onUpdatePost}
                    onDeletePost={props.onDeletePost}
                />}
                {activeTab === 'Homepage Sections' && <HomepageSectionManager sections={props.homepageSections} onUpdate={props.onUpdateHomepageSections} />}
                {activeTab === 'Categories' && <CategoryManager categories={props.categories} onUpdateCategories={props.onUpdateCategories} />}
                {activeTab === 'Banners' && <BannerManager banners={props.banners} onUpdateBanners={props.onUpdateBanners} />}
                {activeTab === 'Export Data' && <ExportDataManager {...props} />}
            </div>
        </div>
    );
};

const HomepageSectionManager: FC<{ sections: HomepageSectionConfig[], onUpdate: (sections: HomepageSectionConfig[]) => void }> = ({ sections, onUpdate }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSection, setEditingSection] = useState<HomepageSectionConfig | null>(null);

    const sortedSections = useMemo(() => [...sections].sort((a, b) => a.order - b.order), [sections]);

    const openEditModal = (section: HomepageSectionConfig) => {
        setEditingSection(section);
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        const newSection: HomepageSectionConfig = {
            id: `tag-${Date.now()}`,
            title: '',
            order: sections.length + 1,
            tag: '',
        };
        setEditingSection(newSection);
        setIsModalOpen(true);
    };
    
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingSection(null);
    };

    const handleSave = (sectionData: HomepageSectionConfig) => {
        let newSections;
        if (sections.some(s => s.id === sectionData.id)) {
            newSections = sections.map(s => s.id === sectionData.id ? sectionData : s);
        } else {
            newSections = [...sections, sectionData];
        }
        onUpdate(newSections);
        closeModal();
    };

    const handleMove = (index: number, direction: 'up' | 'down') => {
        const currentSections = [...sections].sort((a, b) => a.order - b.order);
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
        if (targetIndex < 0 || targetIndex >= currentSections.length) return;
    
        const reorderedSections = [...currentSections];
        const [movedItem] = reorderedSections.splice(index, 1);
        reorderedSections.splice(targetIndex, 0, movedItem);
    
        onUpdate(reorderedSections);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this homepage section?')) {
            onUpdate(sections.filter(s => s.id !== id));
        }
    };

    const getSectionType = (id: string) => {
        if (id === 'weekly') return 'Weekly Picks';
        if (id === 'viral') return 'Most Viral';
        if (id === 'all') return 'All Gems Grid';
        return 'Tag-Based';
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
            <div className="flex justify-between items-center mb-4">
                 <h2 className="text-2xl font-bold">Homepage Sections</h2>
                 <button onClick={openAddModal} className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity">Add Section</button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Order</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {sortedSections.map((section, index) => { 
                             const isCustom = !['weekly', 'viral', 'all'].includes(section.id);
                             return (
                                <tr key={section.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <button onClick={() => handleMove(index, 'up')} disabled={index === 0} className="disabled:opacity-20 mr-2">⬆️</button>
                                        <button onClick={() => handleMove(index, 'down')} disabled={index === sortedSections.length - 1} className="disabled:opacity-20">⬇️</button>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{section.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">{getSectionType(section.id)} {section.tag && `(${section.tag})`}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => openEditModal(section)} className="text-orange-600 hover:text-orange-900 mr-4">Edit</button>
                                        {isCustom && <button onClick={() => handleDelete(section.id)} className="text-red-600 hover:text-red-900">Delete</button>}
                                    </td>
                                </tr>
                             );
                        })}
                    </tbody>
                </table>
            </div>
             {isModalOpen && editingSection && <SectionFormModal section={editingSection} onSave={handleSave} onClose={closeModal} />}
        </div>
    );
};

const SectionFormModal: FC<{ section: HomepageSectionConfig, onSave: (data: HomepageSectionConfig) => void, onClose: () => void }> = ({ section, onSave, onClose }) => {
    const [formData, setFormData] = useState(section);
    const isCustom = !['weekly', 'viral', 'all'].includes(section.id);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = 'unset' };
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleBadgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = e.target;
        setFormData(prev => ({...prev, badge: value ? { text: value, className: 'bg-indigo-500' } : undefined }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Edit Homepage Section</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </header>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="font-semibold text-slate-600 block mb-1">Title</label>
                        <input name="title" value={formData.title} onChange={handleChange} placeholder="Section Title" className="w-full p-2 border rounded" required />
                    </div>
                     {isCustom && (
                         <div>
                            <label className="font-semibold text-slate-600 block mb-1">Tag (for reference)</label>
                            <input name="tag" value={formData.tag || ''} onChange={handleChange} placeholder="e.g., AI, Design" className="w-full p-2 border rounded" required />
                         </div>
                     )}
                     <div>
                        <label className="font-semibold text-slate-600 block mb-1">Badge Text (Optional)</label>
                        <input name="badge" value={formData.badge?.text || ''} onChange={handleBadgeChange} placeholder="e.g., 🚀 New" className="w-full p-2 border rounded" />
                     </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-lg">Cancel</button>
                        <button type="submit" className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-2 px-4 rounded-lg">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

interface WebPostManagerProps {
    gems: Gem[];
    categories: string[];
    homepageSections: HomepageSectionConfig[];
    onAddPost: (gemData: Omit<Gem, 'id' | 'likeCount' | 'comments'>) => void;
    onUpdatePost: (gem: Gem) => void;
    onDeletePost: (id: number) => void;
}
const WebPostManager: FC<WebPostManagerProps> = ({ gems, categories, homepageSections, onAddPost, onUpdatePost, onDeletePost }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPost, setEditingPost] = useState<Omit<Gem, 'likeCount' | 'comments'> | Gem | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredPosts = useMemo(() => {
        return gems.filter(gem => 
            gem.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [gems, searchTerm]);

    const openAddModal = () => {
        setEditingPost(DEFAULT_POST);
        setIsModalOpen(true);
    };

    const openEditModal = (post: Gem) => {
        setEditingPost(post);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingPost(null);
    };

    const handleSave = (postData: Omit<Gem, 'likeCount' | 'comments'> | Gem) => {
        if ('id' in postData) {
            onUpdatePost(postData as Gem);
        } else {
            onAddPost(postData);
        }
        closeModal();
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                <h2 className="text-2xl font-bold">Manage Web Posts ({gems.length})</h2>
                <div className="flex items-center gap-4">
                     <div className="relative">
                        <input
                            type="text"
                            placeholder="Search by name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full sm:w-64 pl-10 pr-4 py-2 bg-slate-100 border-2 border-slate-200 rounded-full focus:outline-none focus:border-orange-500 focus:bg-white focus:ring-0 transition-colors"
                        />
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <SearchIcon className="w-5 h-5 text-slate-400" />
                        </div>
                    </div>
                    <button onClick={openAddModal} className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity">Add Web Post</button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Likes</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {filteredPosts.map(post => (
                            <tr key={post.id}>
                                <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{post.title}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-slate-500">{post.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-slate-500 flex items-center gap-1"><HeartIcon isLiked={true} className="w-4 h-4 text-red-400" /> {post.likeCount}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => openEditModal(post)} className="text-orange-600 hover:text-orange-900 mr-4">Edit</button>
                                    <button onClick={() => onDeletePost(post.id)} className="text-red-600 hover:text-red-900">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && editingPost && <WebPostFormModal post={editingPost} categories={categories} homepageSections={homepageSections} onSave={handleSave} onClose={closeModal} />}
        </div>
    );
};

const WebPostFormModal: FC<{ 
    post: Omit<Gem, 'likeCount' | 'comments'> | Gem, 
    categories: string[],
    homepageSections: HomepageSectionConfig[], 
    onSave: (data: any) => void, 
    onClose: () => void 
}> = ({ post, categories, homepageSections, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        ...post,
        tags: Array.isArray(post.tags) ? post.tags.join(', ') : '',
    });
    const [errors, setErrors] = useState<{ title?: string; longDescription?: string }>({});
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string>(post.imageUrl || '');

    const manualSections = useMemo(() => 
        homepageSections.filter(s => !['all'].includes(s.id)),
    [homepageSections]);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = 'unset' };
    }, []);

    const getWordCount = (str: string) => str.trim().split(/\s+/).filter(Boolean).length;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        setFormData(prev => ({ ...prev, [name]: value }));

        if (name === 'title') {
            setErrors(prev => ({
                ...prev,
                title: getWordCount(value) > 20 ? 'Title cannot exceed 20 words.' : undefined,
            }));
        }
        if (name === 'longDescription') {
            setErrors(prev => ({
                ...prev,
                longDescription: getWordCount(value) > 1000 ? 'Description cannot exceed 1000 words.' : undefined,
            }));
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
    
        if (file.size > 3 * 1024 * 1024) { // 3MB limit
            alert('Image size exceeds 3MB. Please choose a smaller file.');
            return;
        }
    
        const reader = new FileReader();
        reader.onload = (event) => {
            setImagePreviewUrl(event.target?.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveImage = () => {
        setImagePreviewUrl('');
        const fileInput = document.getElementById('image-upload-input') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    };

    const handleSectionChange = (sectionId: string) => {
        setFormData(prev => {
            const currentSections = prev.homepageSectionIds || [];
            const newSections = currentSections.includes(sectionId)
                ? currentSections.filter(id => id !== sectionId)
                : [...currentSections, sectionId];
            return { ...prev, homepageSectionIds: newSections };
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (errors.title || errors.longDescription) return;
    
        const shortDescription = formData.longDescription.substring(0, 50) + (formData.longDescription.length > 50 ? '...' : '');
    
        let finalImageUrl = imagePreviewUrl;
        if (!finalImageUrl && !('id' in post)) {
            // If it's a new post and the image was removed/never added, assign a placeholder
            finalImageUrl = `https://picsum.photos/400/300?random=${Date.now()}`;
        }
    
        onSave({
            ...formData,
            tags: typeof formData.tags === 'string' 
                ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
                : [],
            description: shortDescription,
            imageUrl: finalImageUrl,
            isWeeklyPick: formData.homepageSectionIds.includes('weekly'),
        });
    };
    
    const isSaveDisabled = !!errors.title || !!errors.longDescription;

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-xl font-bold">{'id' in post ? 'Edit' : 'Add'} Web Post</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </header>
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
                    <div>
                        <label className="font-semibold text-slate-600 block mb-1">Title</label>
                        <input name="title" value={formData.title} onChange={handleChange} placeholder="Title" className="w-full p-2 border rounded" required />
                        <div className="flex justify-between items-center">
                            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                            <p className={`text-xs text-slate-500 mt-1 ml-auto ${getWordCount(formData.title) > 20 ? 'font-bold text-red-500' : ''}`}>
                                {getWordCount(formData.title)} / 20 words
                            </p>
                        </div>
                    </div>
                     <div>
                        <label className="font-semibold text-slate-600 block mb-1">Website URL</label>
                        <input name="websiteUrl" value={formData.websiteUrl} onChange={handleChange} placeholder="https://example.com" className="w-full p-2 border rounded" required />
                    </div>
                    <div>
                        <label className="font-semibold text-slate-600 block mb-1">Image</label>
                        <div className="flex items-center gap-4 mt-2">
                            <img 
                                src={imagePreviewUrl || "https://placehold.co/128x80/e2e8f0/cbd5e1?text=No+Image"} 
                                alt="Post preview" 
                                className="w-32 h-20 object-cover rounded-lg border-2 border-slate-200"
                            />
                            <div className="flex-grow">
                                <div className="flex items-center gap-2">
                                    <label htmlFor="image-upload-input" className="cursor-pointer bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors text-sm">
                                        Upload Image
                                    </label>
                                    {imagePreviewUrl && (
                                        <button 
                                            type="button" 
                                            onClick={handleRemoveImage}
                                            className="bg-red-100 text-red-700 font-semibold py-2 px-4 rounded-lg hover:bg-red-200 transition-colors text-sm"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                                <input 
                                    id="image-upload-input"
                                    type="file" 
                                    className="hidden" 
                                    accept="image/*" 
                                    onChange={handleImageUpload} 
                                />
                                <p className="text-xs text-slate-500 mt-2">Optional. Max 3MB. <br />If empty, a placeholder is used for new posts.</p>
                            </div>
                        </div>
                    </div>
                    <div>
                        <label className="font-semibold text-slate-600 block mb-1">Description</label>
                        <textarea name="longDescription" value={formData.longDescription} onChange={handleChange} placeholder="A detailed description of the website..." className="w-full p-2 border rounded" rows={5} required />
                        <div className="flex justify-between items-center">
                            {errors.longDescription && <p className="text-red-500 text-sm mt-1">{errors.longDescription}</p>}
                            <p className={`text-xs text-slate-500 mt-1 ml-auto ${getWordCount(formData.longDescription) > 1000 ? 'font-bold text-red-500' : ''}`}>
                                {getWordCount(formData.longDescription)} / 1000 words
                            </p>
                        </div>
                    </div>
                     <div>
                        <label className="font-semibold text-slate-600 block mb-1">Category</label>
                         <select name="category" value={formData.category} onChange={handleChange} className="w-full p-2 border rounded bg-white" required>
                            <option value="" disabled>Select a category</option>
                            {categories.filter(c => c !== 'All').map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="font-semibold text-slate-600 block mb-1">Tags</label>
                        <input name="tags" value={formData.tags} onChange={handleChange} placeholder="e.g., AI, Productivity, New Launch" className="w-full p-2 border rounded" />
                        <p className="text-xs text-slate-500 mt-1">Comma-separated values used for search.</p>
                    </div>
                    
                    <div className="p-4 border-2 border-dashed border-slate-200 rounded-lg">
                        <label className="font-semibold text-slate-700 block mb-2">Homepage Sections</label>
                        <p className="text-sm text-slate-500 mb-3">Select which homepage sections this post should appear in.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                           {manualSections.map(section => (
                               <label key={section.id} className="flex items-center gap-2 p-2 rounded-md hover:bg-slate-100 cursor-pointer">
                                   <input
                                       type="checkbox"
                                       checked={formData.homepageSectionIds.includes(section.id)}
                                       onChange={() => handleSectionChange(section.id)}
                                       className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                                   />
                                   <span>{section.title}</span>
                               </label>
                           ))}
                        </div>
                    </div>
                    
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 mt-6">
                        <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-lg">Cancel</button>
                        <button type="submit" disabled={isSaveDisabled} className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed">Save</button>
                    </div>
                </form>
            </div>
        </div>
    )
};

interface CategoryManagerProps {
    categories: string[];
    onUpdateCategories: (categories: string[]) => void;
}
const CategoryManager: FC<CategoryManagerProps> = ({ categories, onUpdateCategories }) => {
    const [newCategory, setNewCategory] = useState('');

    const handleAdd = () => {
        if (newCategory && !categories.includes(newCategory)) {
            onUpdateCategories([...categories, newCategory]);
            setNewCategory('');
        }
    };

    const handleDelete = (categoryToDelete: string) => {
        onUpdateCategories(categories.filter(c => c !== categoryToDelete));
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
            <h2 className="text-2xl font-bold mb-4">Manage Categories</h2>
            <div className="flex gap-2 mb-6">
                <input value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="New category name" className="flex-grow p-2 border rounded-lg" />
                <button onClick={handleAdd} className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-2 px-4 rounded-lg">Add</button>
            </div>
            <ul className="space-y-2">
                {categories.filter(c => c !== 'All').map(cat => (
                    <li key={cat} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                        <span>{cat}</span>
                        <button onClick={() => handleDelete(cat)} className="text-red-500 hover:text-red-700 font-semibold">Remove</button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

interface BannerManagerProps {
    banners: Banner[];
    onUpdateBanners: (banners: Banner[]) => void;
}
const BannerManager: FC<BannerManagerProps> = ({ banners, onUpdateBanners }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);

    const openAddModal = () => {
        setEditingBanner(DEFAULT_BANNER);
        setEditingIndex(null);
        setIsModalOpen(true);
    };

    const openEditModal = (banner: Banner, index: number) => {
        setEditingBanner(banner);
        setEditingIndex(index);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingBanner(null);
        setEditingIndex(null);
    };

    const handleSave = (bannerData: Banner) => {
        const newBanners = [...banners];
        if (editingIndex !== null) {
            newBanners[editingIndex] = bannerData;
        } else {
            newBanners.push(bannerData);
        }
        onUpdateBanners(newBanners);
        closeModal();
    };

    const handleDelete = (index: number) => {
        if (window.confirm('Are you sure you want to delete this banner?')) {
            onUpdateBanners(banners.filter((_, i) => i !== index));
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Manage Banners ({banners.length})</h2>
                <button onClick={openAddModal} className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity">Add Banner</button>
            </div>
            <div className="space-y-4">
                {banners.map((banner, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                        <img src={banner.img} alt={banner.text} className="w-32 h-16 object-cover rounded-md" />
                        <p className="flex-grow font-semibold">{banner.text}</p>
                        <div>
                             <button onClick={() => openEditModal(banner, index)} className="text-orange-600 hover:text-orange-900 mr-4">Edit</button>
                             <button onClick={() => handleDelete(index)} className="text-red-600 hover:text-red-900">Delete</button>
                        </div>
                    </div>
                ))}
            </div>
            {isModalOpen && editingBanner && <BannerFormModal banner={editingBanner} onSave={handleSave} onClose={closeModal} />}
        </div>
    );
};

const BannerFormModal: FC<{ banner: Banner, onSave: (data: Banner) => void, onClose: () => void }> = ({ banner, onSave, onClose }) => {
    const [formData, setFormData] = useState(banner);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = 'unset' };
    }, []);
    
    const compressImage = (file: File, quality = 0.8, maxWidth = 1200): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target?.result as string;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const scale = maxWidth / img.width;
                    canvas.width = Math.min(img.width, maxWidth);
                    canvas.height = img.height * (canvas.width / img.width);
    
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return reject(new Error('Could not get canvas context'));
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                img.onerror = (error) => reject(error);
            };
            reader.onerror = (error) => reject(error);
        });
    };
    
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 3 * 1024 * 1024) { // 3MB limit
            alert('Image size exceeds 3MB. Please choose a smaller file.');
            return;
        }
        
        setIsLoading(true);
        try {
            const compressedImg = await compressImage(file);
            setFormData(prev => ({...prev, img: compressedImg }));
        } catch (error) {
            console.error("Image compression failed:", error);
            alert("Failed to process image. Please try a different one.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

     return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-xl font-bold">{banner.text ? 'Edit' : 'Add'} Banner</h2>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </header>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="font-semibold text-slate-600 block mb-1">Banner Text</label>
                        <input name="text" value={formData.text} onChange={handleChange} placeholder="e.g., Unlock Secret Tools" className="w-full p-2 border rounded" required />
                    </div>
                     <div>
                        <label className="font-semibold text-slate-600 block mb-1">Website URL (Optional)</label>
                        <input name="visitUrl" value={formData.visitUrl} onChange={handleChange} placeholder="https://example.com" className="w-full p-2 border rounded" />
                    </div>
                    <div>
                        <label className="font-semibold text-slate-600 block mb-1">Banner Image</label>
                        <div className="flex items-center gap-4 mt-2">
                           <img 
                                src={formData.img || "https://placehold.co/200x100/e2e8f0/cbd5e1?text=No+Image"} 
                                alt="Banner preview" 
                                className="w-48 h-24 object-cover rounded-lg border-2 border-slate-200"
                            />
                            <div className="flex-grow">
                                <label htmlFor="banner-image-upload" className={`cursor-pointer bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors text-sm ${isLoading ? 'opacity-50 cursor-wait' : ''}`}>
                                    {isLoading ? 'Processing...' : 'Upload Image'}
                                </label>
                                <input id="banner-image-upload" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={isLoading} />
                                <p className="text-xs text-slate-500 mt-2">Recommended 3:1 ratio (e.g., 1200x400px). Max 3MB.</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-lg">Cancel</button>
                        <button type="submit" className="bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold py-2 px-4 rounded-lg">Save</button>
                    </div>
                </form>
            </div>
        </div>
    )
};

const ExportDataManager: FC<AdminPageProps> = ({ gems, categories, banners, homepageSections }) => {
    
    const formatForTsFile = (data: any) => JSON.stringify(data, null, 2);

    const dataTsContent = `import { Gem } from './types';\n\nexport const GEMS_DATA: Gem[] = ${formatForTsFile(gems)};`;
    
    const constantsTsContent = `import { HomepageSectionConfig } from './types';\n\nexport const BANNERS = ${formatForTsFile(banners)};\n\nexport const CATEGORIES = ${formatForTsFile(categories)};\n\nexport const INITIAL_HOMEPAGE_SECTIONS: HomepageSectionConfig[] = ${formatForTsFile(homepageSections)};`;

    const handleCopy = (content: string, fieldName: string) => {
        navigator.clipboard.writeText(content);
        alert(`'${fieldName}' content copied to clipboard!`);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-red-600">Save & Export Changes</h2>
                <p className="mt-2 text-slate-600">
                    Your changes are currently saved only in your browser. To make them permanent for all users, you must update the website's source code and redeploy. Follow the steps below carefully.
                </p>
            </div>

            <div className="border border-slate-200 rounded-lg p-4">
                <h3 className="text-lg font-bold">Step 1: Update `data.ts`</h3>
                <p className="text-sm text-slate-500 mt-1 mb-3">Copy this code and replace the entire content of the <strong>`data.ts`</strong> file in your project.</p>
                <div className="relative">
                    <textarea 
                        readOnly 
                        value={dataTsContent} 
                        className="w-full h-48 bg-slate-100 text-slate-800 font-mono text-xs p-2 rounded-md border border-slate-300"
                    />
                    <button onClick={() => handleCopy(dataTsContent, 'data.ts')} className="absolute top-2 right-2 bg-slate-300 text-slate-800 text-xs font-bold px-2 py-1 rounded hover:bg-slate-400">Copy</button>
                </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-4">
                <h3 className="text-lg font-bold">Step 2: Update `constants.ts`</h3>
                <p className="text-sm text-slate-500 mt-1 mb-3">Copy this code and replace ONLY the corresponding variables (`BANNERS`, `CATEGORIES`, `INITIAL_HOMEPAGE_SECTIONS`) at the top of the <strong>`constants.ts`</strong> file. Do not replace the whole file.</p>
                <div className="relative">
                    <textarea 
                        readOnly 
                        value={constantsTsContent} 
                        className="w-full h-48 bg-slate-100 text-slate-800 font-mono text-xs p-2 rounded-md border border-slate-300"
                    />
                     <button onClick={() => handleCopy(constantsTsContent, 'constants.ts')} className="absolute top-2 right-2 bg-slate-300 text-slate-800 text-xs font-bold px-2 py-1 rounded hover:bg-slate-400">Copy</button>
                </div>
            </div>
            
             <div className="bg-orange-100 border-l-4 border-orange-500 text-orange-700 p-4 rounded-md">
                <p className="font-bold">Step 3: Redeploy</p>
                <p>After saving both files with the new content, redeploy your website. Your changes will now be live and permanent for everyone.</p>
            </div>
        </div>
    );
};

export default AdminPage;