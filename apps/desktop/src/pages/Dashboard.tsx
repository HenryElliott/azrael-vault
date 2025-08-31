import React, { useState, useEffect } from 'react';
import { useVault } from '../contexts/VaultContext';
import { Button } from '@azrael-vault/ui';
import { 
  Plus, 
  Search, 
  FileText, 
  Image, 
  Music, 
  Video, 
  Tag,
  Clock,
  Settings,
  Upload
} from 'lucide-react';
import { formatRelativeDate, formatFileSize, getColorHash } from '@azrael-vault/ui';

const Dashboard: React.FC = () => {
  const { state, addDocument, setSearchQuery, selectDocument } = useVault();
  const [recentDocuments, setRecentDocuments] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalSize: 0,
    tags: new Set<string>()
  });

  useEffect(() => {
    // Calculate stats from documents
    const tags = new Set<string>();
    let totalSize = 0;
    
    state.documents.forEach(doc => {
      totalSize += doc.size || 0;
      doc.tags?.forEach(tag => tags.add(tag));
    });

    setStats({
      totalDocuments: state.documents.length,
      totalSize,
      tags
    });

    // Get recent documents
    const recent = [...state.documents]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 5);
    setRecentDocuments(recent);
  }, [state.documents]);

  const handleCreateNote = () => {
    const newDoc = {
      title: 'Untitled Note',
      content: '# New Note\n\nStart writing here...',
      tags: [],
      type: 'note' as const
    };
    addDocument(newDoc);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'note':
        return <FileText className="w-4 h-4" />;
      case 'image':
        return <Image className="w-4 h-4" />;
      case 'audio':
        return <Music className="w-4 h-4" />;
      case 'video':
        return <Video className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex-1 p-6 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome back to {state.vaultName || 'Azrael Vault'}
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Your secure, local-first knowledge vault
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Documents
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalDocuments}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Tag className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Tags
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.tags.size}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Upload className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Storage Used
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatFileSize(stats.totalSize)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Last Sync
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {state.lastSyncAt ? formatRelativeDate(new Date(state.lastSyncAt)) : 'Never'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="flex flex-wrap gap-4">
            <Button onClick={handleCreateNote} className="flex items-center">
              <Plus className="w-4 h-4 mr-2" />
              New Note
            </Button>
            <Button variant="outline" className="flex items-center">
              <Upload className="w-4 h-4 mr-2" />
              Import Files
            </Button>
            <Button variant="outline" className="flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search your vault..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Recent Documents */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recent Documents
          </h2>
          {recentDocuments.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                No documents yet. Create your first note to get started!
              </p>
              <Button onClick={handleCreateNote}>
                Create Your First Note
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                  onClick={() => selectDocument(doc.id)}
                >
                  <div className="flex items-center justify-center w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg mr-4">
                    {getDocumentIcon(doc.type)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {doc.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {formatRelativeDate(new Date(doc.updatedAt))}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {doc.tags?.slice(0, 3).map((tag: string) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs rounded-full"
                        style={{ 
                          backgroundColor: getColorHash(tag) + '20',
                          color: getColorHash(tag)
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                    {doc.tags?.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{doc.tags.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
