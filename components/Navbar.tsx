
import React, { useState } from 'react';
import { Search, Home, Menu, X, Heart, User, Bell } from 'lucide-react';

interface NavbarProps {
  onSearch: (query: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-2 flex-shrink-0 cursor-pointer" onClick={() => window.location.reload()}>
            <div className="p-1.5 bg-blue-600 rounded-lg">
              <Home className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-blue-600 hidden sm:block">Zemini</span>
          </div>

          {/* Nav Links - Desktop */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-blue-600 transition-colors">Buy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Rent</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Sell</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Home Loans</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Agent finder</a>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSubmit} className="flex-grow max-w-md relative">
            <input
              type="text"
              placeholder="Address, Neighborhood, Zip..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <button type="submit" className="hidden">Search</button>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors hidden sm:block">
              <Heart className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors hidden sm:block">
              <Bell className="w-5 h-5" />
            </button>
            <div className="h-8 w-px bg-gray-200 mx-1 hidden sm:block"></div>
            <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
              <User className="w-5 h-5" />
              <span className="hidden md:inline">Sign In</span>
            </button>
            <button 
              className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg p-4 animate-in slide-in-from-top duration-200">
          <div className="flex flex-col gap-4">
            <a href="#" className="px-4 py-2 text-lg font-medium hover:bg-gray-50 rounded-lg">Buy</a>
            <a href="#" className="px-4 py-2 text-lg font-medium hover:bg-gray-50 rounded-lg">Rent</a>
            <a href="#" className="px-4 py-2 text-lg font-medium hover:bg-gray-50 rounded-lg">Sell</a>
            <a href="#" className="px-4 py-2 text-lg font-medium hover:bg-gray-50 rounded-lg">Agent Finder</a>
            <hr />
            <a href="#" className="px-4 py-2 text-lg font-medium hover:bg-gray-50 rounded-lg">Saved Homes</a>
            <a href="#" className="px-4 py-2 text-lg font-medium hover:bg-gray-50 rounded-lg">Settings</a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
