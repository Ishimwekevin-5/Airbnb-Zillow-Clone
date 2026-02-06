
export interface Property {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  type: 'House' | 'Condo' | 'Townhouse' | 'Multi-family';
  status: 'For Sale' | 'For Rent' | 'Sold';
  imageUrl: string;
  description: string;
  lat: number;
  lng: number;
  yearBuilt: number;
  neighborhood: string;
}

export interface SearchFilters {
  query: string;
  minPrice: number | null;
  maxPrice: number | null;
  beds: number | null;
  baths: number | null;
  homeType: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
