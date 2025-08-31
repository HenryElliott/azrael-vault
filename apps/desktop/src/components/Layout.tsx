import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useVault } from '../contexts/VaultContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '@azrael-vault/ui';
import { 
  Home, 
  Plus, 
  Search, 
  Settings, 
  Moon, 
  Sun, 
  Menu,
  FileText,
  Tag,
  Clock
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useVault();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  const recentDocuments = state.documents
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5);

  const allTags = Array.from(
    new Set(state.documents.flatMap(doc => doc.tags || []))
  );

  const handleCreateNote = () => {
    navigate('/editor/new');
  };

  const handleDocumentClick = (id: string) => {
    navigate(`/editor/${id}`);
  };

  const handleTagClick = (tag: string) => {
    // TODO: Implement tag filtering
    console.log('Filter by tag:', tag);
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-card border-r border-border transition-all duration-300 flex flex-col`}>
        {/* Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <h1 className="text-xl font-bold text-foreground">Azrael Vault</h1>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 p-4 space-y-4">
          {/* Main Navigation */}
          <div className="space-y-2">
            <Button
              variant={location.pathname === '/' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => navigate('/')}
            >
              <Home className="w-4 h-4 mr-2" />
              {sidebarOpen && 'Dashboard'}
            </Button>
            
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={handleCreateNote}
            >
              <Plus className="w-4 h-4 mr-2" />
              {sidebarOpen && 'New Note'}
            </Button>
          </div>

          {/* Recent Documents */}
          {sidebarOpen && recentDocuments.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                Recent
              </h3>
              <div className="space-y-1">
                {recentDocuments.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => handleDocumentClick(doc.id)}
                    className="w-full text-left px-2 py-1 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded truncate"
                    title={doc.title}
                  >
                    {doc.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {sidebarOpen && allTags.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center">
                <Tag className="w-3 h-3 mr-1" />
                Tags
              </h3>
              <div className="space-y-1">
                {allTags.slice(0, 10).map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTagClick(tag)}
                    className="w-full text-left px-2 py-1 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded truncate"
                  >
                    #{tag}
                  </button>
                ))}
                {allTags.length > 10 && (
                  <span className="text-xs text-muted-foreground px-2">
                    +{allTags.length - 10} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/settings')}
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="h-12 bg-card border-b border-border flex items-center px-4">
          <div className="flex-1">
            {/* Search bar could go here */}
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">
              {state.documents.length} documents
            </span>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;
