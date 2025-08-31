import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useVault } from '../contexts/VaultContext';
import { Button } from '@azrael-vault/ui';
import { 
  Settings as SettingsIcon,
  Moon,
  Sun,
  Monitor,
  Shield,
  Database,
  Download,
  Upload,
  Trash2,
  Key,
  Lock
} from 'lucide-react';

const Settings: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { state } = useVault();
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);

  const handleExportVault = async () => {
    setExporting(true);
    try {
      // TODO: Implement vault export
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Exporting vault...');
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const handleImportVault = async () => {
    setImporting(true);
    try {
      // TODO: Implement vault import
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Importing vault...');
    } catch (error) {
      console.error('Import failed:', error);
    } finally {
      setImporting(false);
    }
  };

  const handleClearVault = async () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      // TODO: Implement vault clearing
      console.log('Clearing vault...');
    }
  };

  return (
    <div className="flex-1 p-6 bg-background">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center">
            <SettingsIcon className="w-8 h-8 mr-3" />
            Settings
          </h1>
          <p className="text-muted-foreground">
            Configure your Azrael Vault preferences and manage your data
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Appearance */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
              <Monitor className="w-5 h-5 mr-2" />
              Appearance
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Theme
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant={theme === 'light' ? 'default' : 'outline'}
                    onClick={() => setTheme('light')}
                    className="flex items-center"
                  >
                    <Sun className="w-4 h-4 mr-2" />
                    Light
                  </Button>
                  <Button
                    variant={theme === 'dark' ? 'default' : 'outline'}
                    onClick={() => setTheme('dark')}
                    className="flex items-center"
                  >
                    <Moon className="w-4 h-4 mr-2" />
                    Dark
                  </Button>
                  <Button
                    variant={theme === 'system' ? 'default' : 'outline'}
                    onClick={() => setTheme('system')}
                    className="flex items-center"
                  >
                    <Monitor className="w-4 h-4 mr-2" />
                    System
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Security
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <h3 className="font-medium text-foreground">End-to-End Encryption</h3>
                  <p className="text-sm text-muted-foreground">All data is encrypted locally</p>
                </div>
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <Lock className="w-4 h-4 text-green-600 dark:text-green-400" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <h3 className="font-medium text-foreground">Key Derivation</h3>
                  <p className="text-sm text-muted-foreground">Argon2id with 262,144 iterations</p>
                </div>
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <Key className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Storage */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
              <Database className="w-5 h-5 mr-2" />
              Storage
            </h2>
            
            <div className="space-y-4">
              <div className="p-3 bg-muted/50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-foreground">Documents</span>
                  <span className="text-sm text-muted-foreground">{state.documents.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-foreground">Storage Used</span>
                  <span className="text-sm text-muted-foreground">
                    {state.documents.reduce((acc, doc) => acc + (doc.size || 0), 0).toLocaleString()} bytes
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Button
                  onClick={handleExportVault}
                  disabled={exporting}
                  className="w-full flex items-center"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {exporting ? 'Exporting...' : 'Export Vault'}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={handleImportVault}
                  disabled={importing}
                  className="w-full flex items-center"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {importing ? 'Importing...' : 'Import Vault'}
                </Button>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-card border border-destructive/20 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-destructive mb-4">
              Danger Zone
            </h2>
            
            <div className="space-y-4">
              <div className="p-3 bg-destructive/10 rounded-lg">
                <h3 className="font-medium text-destructive mb-2">Clear All Data</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  This will permanently delete all your documents and cannot be undone.
                </p>
                <Button
                  variant="destructive"
                  onClick={handleClearVault}
                  className="flex items-center"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Vault
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="mt-8 bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">About</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Version:</span>
              <span className="ml-2 text-foreground">0.1.0</span>
            </div>
            <div>
              <span className="text-muted-foreground">License:</span>
              <span className="ml-2 text-foreground">MIT</span>
            </div>
            <div>
              <span className="text-muted-foreground">Platform:</span>
              <span className="ml-2 text-foreground">Desktop</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
