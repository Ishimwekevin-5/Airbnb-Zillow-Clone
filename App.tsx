
import React, { useState, useMemo, useEffect } from 'react';
import Navbar from './components/Navbar';
import PropertyCard from './components/PropertyCard';
import MapView from './components/MapView';
import PropertyDetails from './components/PropertyDetails';
import AIChat from './components/AIChat';
import { MOCK_PROPERTIES } from './constants';
import { Property, SearchFilters } from './types';
import { parseNaturalLanguageSearch } from './services/geminiService';
import { SlidersHorizontal, Map as MapIcon, List as ListIcon, ChevronDown, Home } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<'split' | 'map' | 'list'>('split');
  const [properties, setProperties] = useState<Property[]>(MOCK_PROPERTIES);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    minPrice: null,
    maxPrice: null,
    beds: null,
    baths: null,
    homeType: []
  });
  const [isProcessingSearch, setIsProcessingSearch] = useState(false);

  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      if (filters.minPrice && p.price < filters.minPrice) return false;
      if (filters.maxPrice && p.price > filters.maxPrice) return false;
      if (filters.beds && p.beds < filters.beds) return false;
      if (filters.baths && p.baths < filters.baths) return false;
      if (filters.homeType.length > 0 && !filters.homeType.includes(p.type)) return false;
      
      const searchTerms = filters.query.toLowerCase().split(' ').filter(t => t);
      if (searchTerms.length === 0) return true;
      
      const propertyText = `${p.address} ${p.city} ${p.neighborhood} ${p.zip} ${p.description}`.toLowerCase();
      return searchTerms.every(term => propertyText.includes(term));
    });
  }, [properties, filters]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setFilters(prev => ({ ...prev, query: '' }));
      return;
    }
    setIsProcessingSearch(true);
    const parsedFilters = await parseNaturalLanguageSearch(query);
    setFilters(prev => ({
      ...prev,
      query,
      ...parsedFilters
    }));
    setIsProcessingSearch(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      <Navbar onSearch={handleSearch} />

      {/* Enhanced Filter Bar */}
      <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-2.5 flex items-center justify-between overflow-x-auto no-scrollbar gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium hover:border-gray-400 transition-colors whitespace-nowrap">
            Price <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium hover:border-gray-400 transition-colors whitespace-nowrap">
            Beds & Baths <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium hover:border-gray-400 transition-colors whitespace-nowrap">
            Home Type <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 border border-blue-600 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors whitespace-nowrap">
            <SlidersHorizontal className="w-4 h-4" />
            More
          </button>
          <div className="h-6 w-px bg-gray-200 mx-2 hidden sm:block"></div>
          <button className="text-sm text-blue-600 font-medium whitespace-nowrap hover:underline hidden sm:block">Save Search</button>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg shrink-0">
          <button 
            onClick={() => setView('list')}
            className={`p-1.5 rounded-md transition-all ${view === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
          >
            <ListIcon className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setView('split')}
            className={`p-1.5 rounded-md transition-all hidden md:block ${view === 'split' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
          >
            <div className="flex gap-0.5">
              <div className="w-2 h-4 bg-current rounded-sm"></div>
              <div className="w-2 h-4 bg-current rounded-sm opacity-40"></div>
            </div>
          </button>
          <button 
            onClick={() => setView('map')}
            className={`p-1.5 rounded-md transition-all ${view === 'map' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
          >
            <MapIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      <main className="flex-grow flex flex-col md:flex-row overflow-hidden relative">
        {isProcessingSearch && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-20 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-bold text-gray-700">AI Searching...</p>
            </div>
          </div>
        )}

        <div className={`
          ${view === 'map' ? 'hidden' : 'flex flex-col'}
          ${view === 'split' ? 'md:w-[450px] lg:w-[500px] xl:w-[600px]' : 'w-full'}
          h-full bg-white border-r border-gray-200 overflow-hidden shrink-0
        `}>
          <div className="p-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white z-10">
            <h2 className="font-bold text-gray-900">{filteredProperties.length} Results</h2>
            <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wide">
              <span>Sort:</span>
              <button className="font-bold text-gray-900 flex items-center gap-1">Newest <ChevronDown className="w-3 h-3" /></button>
            </div>
          </div>

          <div className="flex-grow overflow-y-auto p-4 custom-scrollbar bg-gray-50/30">
            {filteredProperties.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                  <Home className="w-6 h-6 text-gray-300" />
                </div>
                <h3 className="font-bold text-gray-900">No homes found</h3>
                <p className="text-sm text-gray-500 mt-1">Try broadening your search criteria.</p>
              </div>
            ) : (
              <div className={`grid gap-4 ${view === 'list' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2'}`}>
                {filteredProperties.map(property => (
                  <PropertyCard key={property.id} property={property} onClick={setSelectedProperty} />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={`
          ${view === 'list' ? 'hidden' : 'flex-grow'}
          h-full relative
        `}>
          <MapView properties={filteredProperties} onSelectProperty={setSelectedProperty} />
        </div>
      </main>

      {selectedProperty && (
        <PropertyDetails property={selectedProperty} onClose={() => setSelectedProperty(null)} />
      )}

      <AIChat propertiesContext={filteredProperties} />
    </div>
  );
};

export default App;
