import React, { useState } from 'react';
import { Plus, Menu, X } from 'lucide-react';
import { LeadCatchLogo } from './Logo';

export type NavTab = 'dashboard' | 'leads' | 'quotes' | 'followups' | 'reports' | 'settings' | 'finance' | 'intelligence' | 'daily' | 'overview';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenNewLead: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenNewLead,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: { id: NavTab; label: string }[] = [
    { id: 'dashboard', label: 'Revenue' },
    { id: 'daily', label: 'Daily plan' },
    { id: 'intelligence', label: 'Intelligence' },
    { id: 'overview', label: 'Overview' },
    { id: 'leads', label: 'Pipeline' },
    { id: 'quotes', label: 'Quotes' },
    { id: 'followups', label: 'Recovery' },
    { id: 'reports', label: 'Reports' },
    { id: 'finance', label: 'Research' },
    { id: 'settings', label: 'Settings & Data' },
  ];

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print bg-[#10251d] text-white border-b border-emerald-900 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 sm:gap-8 h-16">
          {/* Zone 1: Single text element Brand wordmark with custom logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center text-left group cursor-pointer focus:outline-hidden transition-opacity hover:opacity-90"
              aria-label="LeadCatch Home"
            >
              <span className="text-xl font-bold tracking-tight text-white">LeadCatch<span className="text-lime-300">.</span></span>
            </button>
          </div>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden 2xl:flex items-center gap-1 sm:gap-2">
            {navLinks.map((link) => {
              const isActive = currentTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'text-[#10251d] bg-lime-300 font-semibold'
                      : 'text-emerald-100 hover:text-white hover:bg-emerald-900'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: primary action + mobile menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenNewLead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-600 focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>New Lead</span>
            </button>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="2xl:hidden p-2 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-900 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="2xl:hidden border-t border-emerald-800 bg-[#10251d] px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer block ${
                  isActive
                    ? 'text-[#10251d] bg-lime-300 font-semibold'
                    : 'text-emerald-100 hover:text-white hover:bg-emerald-900'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
