import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { invoke } from '@tauri-apps/api/tauri';
import { VaultProvider } from './contexts/VaultContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import VaultSetup from './pages/VaultSetup';
import VaultUnlock from './pages/VaultUnlock';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import Settings from './pages/Settings';
import './App.css';

function App() {
  const [vaultStatus, setVaultStatus] = React.useState<'setup' | 'locked' | 'unlocked'>('setup');
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkVaultStatus = async () => {
      try {
        // Check if vault exists and is unlocked
        const vaultInfo = await invoke('get_vault_info');
        setVaultStatus('unlocked');
      } catch (error) {
        // Vault doesn't exist or is locked
        setVaultStatus('setup');
      } finally {
        setLoading(false);
      }
    };

    checkVaultStatus();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading Azrael Vault...</p>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <VaultProvider>
        <Router>
          <div className="min-h-screen bg-background text-foreground">
            {vaultStatus === 'setup' && <VaultSetup onVaultCreated={() => setVaultStatus('unlocked')} />}
            {vaultStatus === 'locked' && <VaultUnlock onVaultUnlocked={() => setVaultStatus('unlocked')} />}
            {vaultStatus === 'unlocked' && (
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/editor/:id?" element={<Editor />} />
                  <Route path="/settings" element={<Settings />} />
                </Routes>
              </Layout>
            )}
          </div>
        </Router>
      </VaultProvider>
    </ThemeProvider>
  );
}

export default App;
