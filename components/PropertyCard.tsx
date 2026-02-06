
import React from 'react';
import { Property } from '../types';
import { Heart, Maximize2, BedDouble, Bath } from 'lucide-react';

interface PropertyCardProps {
  property: Property;
  onClick: (property: Property) => void;
  isCompact?: boolean;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, onClick, isCompact = false }) => {
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(property.price);

  return (
    <div 
      className={`group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 cursor-pointer flex flex-col`}
      onClick={() => onClick(property)}
    >
      {/* Image Section */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={property.imageUrl} 
          alt={property.address}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 px-2 py-1 bg-white/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider rounded text-gray-800 shadow-sm">
          {property.status}
        </div>
        <button 
          className="absolute top-3 right-3 p-1.5 bg-white/80 backdrop-blur-sm rounded-full text-gray-600 hover:text-red-500 hover:bg-white transition-all shadow-sm"
          onClick={(e) => { e.stopPropagation(); /* Favorite logic */ }}
        >
          <Heart className="w-4 h-4" />
        </button>
      </div>

      {/* Content Section */}
      <div className="p-4 flex-grow">
        <div className="flex items-baseline justify-between gap-2 mb-1">
          <h3 className="text-xl font-bold text-gray-900">{formattedPrice}</h3>
          <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase">
            {property.type}
          </span>
        </div>
        
        <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
          <div className="flex items-center gap-1">
            <span className="font-bold text-gray-900">{property.beds}</span>
            <span>bd</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="font-bold text-gray-900">{property.baths}</span>
            <span>ba</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="font-bold text-gray-900">{property.sqft.toLocaleString()}</span>
            <span>sqft</span>
          </div>
        </div>

        <p className="text-sm text-gray-500 truncate mb-1">{property.address}</p>
        <p className="text-xs text-gray-400">{property.neighborhood}, {property.city}</p>
      </div>
    </div>
  );
};

export default PropertyCard;
