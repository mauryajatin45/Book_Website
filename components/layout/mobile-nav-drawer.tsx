'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { User, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavLink {
  href: string;
  label: string;
}

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: NavLink[];
}

export function MobileNavDrawer({ isOpen, onClose, navLinks }: MobileNavDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="lg:hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40 bg-mono-black/50" 
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Slide-over Panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-card border-l border-card-border">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-lg font-semibold text-fg">Menu</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted-bg rounded-md transition-colors"
              aria-label="Close menu"
            >
              <X className="h-5 w-5 text-fg" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto">
            <div className="py-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className="block px-4 py-3 text-base font-medium text-fg hover:bg-muted-bg hover:text-muted transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              
              {/* Account Link for Mobile */}
              <Link
                href="/account"
                onClick={onClose}
                className="flex items-center px-4 py-3 text-base font-medium text-fg hover:bg-muted-bg hover:text-muted transition-colors"
              >
                <User className="h-5 w-5 mr-3" />
                Account
              </Link>
            </div>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-border">
            <p className="text-xs text-muted text-center">
              © 2024 BookStore. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}