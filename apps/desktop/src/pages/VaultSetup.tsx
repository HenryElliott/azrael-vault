import React, { useState } from 'react';
import { invoke } from '@tauri-apps/api/tauri';
import { Button } from '@azrael-vault/ui';
import { Lock, Shield, Zap } from 'lucide-react';

interface VaultSetupProps {
  onVaultCreated: () => void;
}

const VaultSetup: React.FC<VaultSetupProps> = ({ onVaultCreated }) => {
  const [step, setStep] = useState<'welcome' | 'create' | 'confirm'>('welcome');
  const [vaultName, setVaultName] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateVault = async () => {
    if (passphrase !== confirmPassphrase) {
      setError('Passphrases do not match');
      return;
    }

    if (passphrase.length < 12) {
      setError('Passphrase must be at least 12 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await invoke('create_vault', { name: vaultName, passphrase });
      onVaultCreated();
    } catch (err) {
      setError(err as string);
    } finally {
      setLoading(false);
    }
  };

  const validatePassphrase = (phrase: string) => {
    const hasLower = /[a-z]/.test(phrase);
    const hasUpper = /[A-Z]/.test(phrase);
    const hasNumber = /\d/.test(phrase);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(phrase);
    const isLongEnough = phrase.length >= 12;

    return { hasLower, hasUpper, hasNumber, hasSpecial, isLongEnough };
  };

  const passphraseValidation = validatePassphrase(passphrase);

  if (step === 'welcome') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-md w-full mx-4">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome to Azrael Vault
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Your local-first, end-to-end encrypted knowledge vault
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-3">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Zero-knowledge encryption
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Zap className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Works completely offline
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Lock className="w-5 h-5 text-purple-500" />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Your data never leaves your device
                </span>
              </div>
            </div>

            <Button 
              onClick={() => setStep('create')} 
              className="w-full"
            >
              Create Your Vault
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'create') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Create Your Vault
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Vault Name
                </label>
                <input
                  type="text"
                  value={vaultName}
                  onChange={(e) => setVaultName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="My Knowledge Vault"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Master Passphrase
                </label>
                <input
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Enter a strong passphrase"
                />
                
                <div className="mt-2 space-y-1">
                  <div className={`text-xs ${passphraseValidation.isLongEnough ? 'text-green-600' : 'text-gray-500'}`}>
                    ✓ At least 12 characters
                  </div>
                  <div className={`text-xs ${passphraseValidation.hasLower ? 'text-green-600' : 'text-gray-500'}`}>
                    ✓ Lowercase letter
                  </div>
                  <div className={`text-xs ${passphraseValidation.hasUpper ? 'text-green-600' : 'text-gray-500'}`}>
                    ✓ Uppercase letter
                  </div>
                  <div className={`text-xs ${passphraseValidation.hasNumber ? 'text-green-600' : 'text-gray-500'}`}>
                    ✓ Number
                  </div>
                  <div className={`text-xs ${passphraseValidation.hasSpecial ? 'text-green-600' : 'text-gray-500'}`}>
                    ✓ Special character
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confirm Passphrase
                </label>
                <input
                  type="password"
                  value={confirmPassphrase}
                  onChange={(e) => setConfirmPassphrase(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Confirm your passphrase"
                />
              </div>

              {error && (
                <div className="text-red-600 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <Button 
                  variant="outline" 
                  onClick={() => setStep('welcome')}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button 
                  onClick={handleCreateVault}
                  disabled={loading || !vaultName || !passphrase || !confirmPassphrase}
                  className="flex-1"
                >
                  {loading ? 'Creating...' : 'Create Vault'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default VaultSetup;
