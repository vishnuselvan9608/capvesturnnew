import React from 'react';
import { SearchResult } from '../services/marketData';
import { Search } from 'lucide-react';

interface SearchResultsProps {
  query: string;
  results: SearchResult[];
  onSelect: (result: SearchResult) => void;
  isLoading: boolean;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  query,
  results,
  onSelect,
  isLoading
}) => {
  if (!query.trim()) return null;

  if (isLoading) {
    return (
      <div className="absolute z-10 w-full mt-2 bg-white rounded-lg shadow-lg p-4">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Searching...</span>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="absolute z-10 w-full mt-2 bg-white rounded-lg shadow-lg p-4">
        <div className="text-center text-gray-500">
          No results found for "{query}"
        </div>
      </div>
    );
  }

  return (
    <div className="absolute z-10 w-full mt-2 bg-white rounded-lg shadow-lg max-h-96 overflow-y-auto">
      {results.map((result) => (
        <button
          key={result.symbol}
          onClick={() => onSelect(result)}
          className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b last:border-b-0"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="font-medium text-gray-900">{result.name}</div>
              <div className="text-sm text-gray-600">{result.symbol}</div>
            </div>
            <div className="text-xs text-gray-500 mt-1">{result.type}</div>
          </div>
        </button>
      ))}
    </div>
  );
};

export const SearchBar: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}> = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || "Search by company name or symbol..."}
      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
  </div>
);

export default SearchResults;