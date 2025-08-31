import React, { useState } from 'react';
import { invoke } from '@tauri-apps/api/tauri';
import { Button } from '@azrael-vault/ui';
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface VaultUnlockProps {
  onVaultUnlocked: () => void;
}

const VaultUnlock: React.FC<VaultUnlockProps> = ({ onVaultUnlocked }) => {
  const [passphrase, setPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = async () => {
    if (!passphrase.trim()) {
      setError('Please enter your passphrase');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // TODO: Implement actual vault unlocking
      // const result = await invoke('unlock_vault', { passphrase });
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate unlock
      onVaultUnlocked();
    } catch (error) {
      setError('Invalid passphrase. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleUnlock();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-lg p-8 shadow-lg">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Unlock Vault
            </h1>
            <p className="text-muted-foreground">
              Enter your passphrase to access your encrypted vault
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center">
              <AlertCircle className="w-4 h-4 text-destructive mr-2" />
              <span className="text-sm text-destructive">{error}</span>
            </div>
          )}

          {/* Passphrase Input */}
          <div className="mb-6">
            <label htmlFor="passphrase" className="block text-sm font-medium text-foreground mb-2">
              Passphrase
            </label>
            <div className="relative">
              <input
                id="passphrase"
                type={showPassphrase ? 'text' : 'password'}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full px-4 py-3 pr-12 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter your passphrase"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassphrase(!showPassphrase)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                disabled={loading}
              >
                {showPassphrase ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Unlock Button */}
          <Button
            onClick={handleUnlock}
            disabled={loading || !passphrase.trim()}
            className="w-full"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Unlocking...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 mr-2" />
                Unlock Vault
              </>
            )}
          </Button>

          {/* Security Note */}
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground text-center">
              Your passphrase is never stored and is only used to derive encryption keys locally.
              If you forget your passphrase, your data cannot be recovered.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VaultUnlock;
