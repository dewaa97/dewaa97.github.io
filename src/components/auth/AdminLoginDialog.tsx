import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAdminStore } from '@/stores/adminStore';
import { loginAdmin } from '@/lib/api';

export const AdminLoginDialog = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { setAdminSession } = useAdminStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(false);

    try {
      const result = await loginAdmin(password);
      if (result.success && result.token) {
        setAdminSession(result.token);
        setPassword('');
        onClose();
      } else {
        setError(true);
        setPassword('');
      }
    } catch {
      setError(true);
      setPassword('');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  // Portal to <body>: the Spatial top bar uses backdrop-filter, which would trap a fixed overlay inside the bar.
  return createPortal(
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200] backdrop-blur-sm">
      <div className="bg-background text-foreground border border-black/10 rounded-2xl shadow-2xl w-full max-w-sm p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-bold">Owner Login</h2>
          <p className="text-muted-foreground">Sign in to manage articles and drafts</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              placeholder="Enter admin password"
              className={cn(
                'w-full px-4 py-3 rounded-xl bg-white text-[#14161c] placeholder:text-[#8a8e99] border-2 transition-all outline-none',
                error ? 'border-destructive focus:border-destructive' : 'border-black/10 focus:border-[#14161c]'
              )}
              autoFocus
              disabled={isLoading}
            />
            {error && (
              <div className="flex items-center gap-2 text-destructive text-sm px-1 animate-in slide-in-from-top-1">
                <AlertCircle size={14} />
                <span>Incorrect password. Please try again.</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !password}
            className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-50"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <button
          onClick={onClose}
          className="w-full py-2 bg-muted text-foreground rounded-xl font-medium hover:opacity-70 transition-opacity"
        >
          Cancel
        </button>
      </div>
    </div>,
    document.body
  );
};
