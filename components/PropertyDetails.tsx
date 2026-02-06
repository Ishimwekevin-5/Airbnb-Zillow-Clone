
import React, { useEffect, useState } from 'react';
import { Property } from '../types';
import { X, Heart, Share2, Printer, MapPin, Calendar, Ruler, Home, Sparkles, ExternalLink } from 'lucide-react';
import { getNeighborhoodInsights } from '../services/geminiService';

interface PropertyDetailsProps {
  property: Property;
  onClose: () => void;
}

const PropertyDetails: React.FC<PropertyDetailsProps> = ({ property, onClose }) => {
  const [insights, setInsights] = useState<{ text: string; sources: any[] } | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    async function fetchInsights() {
      setLoadingInsights(true);
      const data = await getNeighborhoodInsights(property.neighborhood, property.city);
      setInsights(data);
      setLoadingInsights(false);
    }
    fetchInsights();
  }, [property]);

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(property.price);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in zoom-in-95 duration-300">
        
        {/* Left Side: Images */}
        <div className="md:w-1/2 relative bg-gray-100 h-64 md:h-auto">
          <img 
            src={property.imageUrl} 
            alt={property.address} 
            className="w-full h-full object-cover"
          />
          <button 
            onClick={onClose}
            className="absolute top-4 left-4 p-2 bg-white/90 hover:bg-white rounded-full text-gray-800 shadow-lg md:hidden"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Right Side: Details */}
        <div className="md:w-1/2 flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-1">{formattedPrice}</h2>
              <div className="flex items-center gap-3 text-lg text-gray-600">
                <span className="font-semibold">{property.beds} <span className="font-normal text-gray-400">bd</span></span>
                <span className="font-semibold">{property.baths} <span className="font-normal text-gray-400">ba</span></span>
                <span className="font-semibold">{property.sqft.toLocaleString()} <span className="font-normal text-gray-400">sqft</span></span>
              </div>
              <p className="text-gray-500 mt-2 flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {property.address}, {property.city}, {property.state} {property.zip}
              </p>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors"><Heart className="w-5 h-5" /></button>
              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors"><Share2 className="w-5 h-5" /></button>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors ml-2"><X className="w-6 h-6" /></button>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-grow overflow-y-auto p-6 space-y-8 custom-scrollbar">
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <Home className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Type</p>
                  <p className="text-sm font-medium">{property.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <Calendar className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Built</p>
                  <p className="text-sm font-medium">{property.yearBuilt}</p>
                </div>
              </div>
            </div>

            {/* AI Insights Section */}
            <div className="bg-blue-50/50 rounded-2xl p-5 border border-blue-100">
              <div className="flex items-center gap-2 mb-3 text-blue-700">
                <Sparkles className="w-5 h-5" />
                <h3 className="font-bold">Neighborhood AI Insights</h3>
              </div>
              {loadingInsights ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-4 bg-blue-100 rounded w-full"></div>
                  <div className="h-4 bg-blue-100 rounded w-5/6"></div>
                  <div className="h-4 bg-blue-100 rounded w-4/6"></div>
                </div>
              ) : (
                <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {insights?.text || "Generating insights for this area..."}
                  {insights?.sources && insights.sources.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-blue-100">
                      <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">Sources</p>
                      <div className="flex flex-wrap gap-2">
                        {insights.sources.map((src, idx) => (
                          <a 
                            key={idx} 
                            href={src.url} 
                            target="_blank" 
                            className="flex items-center gap-1 px-2 py-1 bg-white rounded text-[10px] text-blue-600 border border-blue-200 hover:border-blue-400"
                          >
                            {src.title} <ExternalLink className="w-2 h-2" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-bold mb-3">Overview</h3>
              <p className="text-gray-600 leading-relaxed">{property.description}</p>
            </div>

            {/* Contact Form */}
            <div className="pt-6 border-t border-gray-100">
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-200">
                Contact Agent
              </button>
              <p className="text-center text-xs text-gray-400 mt-4 italic">
                Listing courtesy of Zemini Realty Inc.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
