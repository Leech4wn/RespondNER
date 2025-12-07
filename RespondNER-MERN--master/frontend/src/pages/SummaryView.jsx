import React, { useState, useEffect, useMemo } from 'react';

const SummaryView = () => {
  // State for data and loading
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for UI interaction
  const [selectedEntity, setSelectedEntity] = useState(null);

  // --- Data Fetching ---
  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('http://localhost:5000/api/posts');
        if (!response.ok) throw new Error('Failed to fetch summary data');
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, []);

  // --- Data Processing and Aggregation ---
  const { entityFrequencies, detailedBreakdown } = useMemo(() => {
    if (posts.length === 0) {
      return { entityFrequencies: {}, detailedBreakdown: {} };
    }

    // This map translates our UI labels to the model's output labels
    const entityMap = {
      'Location': 'LOC',
      'People': 'PER',
      'Organization': 'ORG',
      'Emergency': 'SOS',
      'Needs': 'NEED' // Make sure this matches your model's label for needs
    };

    const frequencies = { Location: 0, People: 0, Organization: 0, Emergency: 0, Needs: 0 };
    // Initialize breakdown with empty objects for each category
    const breakdown = Object.keys(entityMap).reduce((acc, key) => {
      acc[key] = {};
      return acc;
    }, {});

    // Loop through each post
    posts.forEach(post => {
      // Loop through each of our defined categories
      for (const category in entityMap) {
        const modelLabel = entityMap[category]; // Get the model's label (e.g., 'LOC')
        const regex = new RegExp(`\\[${modelLabel}: (.*?)\\]`, 'gi'); // Build the correct regex
        
        const matches = [...post.namedEntities.matchAll(regex)];
        
        if (matches.length > 0) {
          // Increment the total count for this category
          frequencies[category] += matches.length;

          // Add each specific entity to the detailed breakdown
          matches.forEach(match => {
            const entityName = match[1].trim();
            if (entityName) {
              // Convert entity name to lowercase for consistent counting
              const normalizedEntityName = entityName.toLowerCase();
              breakdown[category][normalizedEntityName] = (breakdown[category][normalizedEntityName] || 0) + 1;
            }
          });
        }
      }
    });

    // Post-processing: Format entity names for display and sort
    const formattedBreakdown = {};
    for (const category in breakdown) {
      const sortedEntries = Object.entries(breakdown[category])
        .sort(([, a], [, b]) => b - a)
        .map(([name, count]) => {
          // Capitalize first letter for display, e.g., "davao" -> "Davao"
          const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
          return [formattedName, count];
        });
      formattedBreakdown[category] = Object.fromEntries(sortedEntries);
    }
    
    return { entityFrequencies: frequencies, detailedBreakdown: formattedBreakdown };
  }, [posts]);

  // --- UI Components ---
  if (isLoading) return <div className="p-8 text-center">Loading Summary...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  const top5Breakdown = Object.keys(detailedBreakdown).reduce((acc, key) => {
    acc[key] = Object.fromEntries(Object.entries(detailedBreakdown[key]).slice(0, 5));
    return acc;
  }, {});

  return (
    <div className="flex flex-col h-full bg-gray-100">
      {/* Header with Filter Buttons */}
      <header className="bg-white p-4 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-gray-600">See Charts by:</span>
          {['Location', 'People', 'Organization', 'Emergency', 'Needs'].map(entity => (
            <FilterButton key={entity} label={entity} isSelected={selectedEntity === entity} onClick={setSelectedEntity} />
          ))}
        </div>
      </header>
      
      {/* Main Content Area - This is the direct translation of the Flutter Row */}
      <main className="flex-1 flex gap-4 p-4 overflow-hidden">
        
        {/* Left Column (flex: 1 in Flutter) */}
        <div className="w-1/3 bg-white rounded-lg shadow border border-gray-200 flex flex-col">
          <Header title="Entity Frequency Table" />
          <div className="flex-1 overflow-y-auto">
            <HierarchicalTable 
              frequencies={entityFrequencies} 
              breakdown={top5Breakdown} 
              selectedEntity={selectedEntity} 
            />
          </div>
        </div>
        
        {/* Right Column (flex: 2 in Flutter) */}
        <div className="w-2/3 bg-white rounded-lg shadow border border-gray-200 flex flex-col">
          <Header title={selectedEntity ? `${selectedEntity} Distribution` : 'Entity Distribution Chart'} />
          <div className="flex-1 overflow-y-auto p-6">
            <DynamicChart 
              frequencies={entityFrequencies} 
              breakdown={detailedBreakdown} 
              selectedEntity={selectedEntity} 
            />
          </div>
        </div>
      </main>
    </div>
  );
};

// --- Reusable & Sub-Components ---

const FilterButton = ({ label, isSelected, onClick }) => (
  <button
    onClick={() => onClick(isSelected ? null : label)}
    className={`px-4 py-1.5 border rounded text-sm font-semibold transition ${
      isSelected
        ? 'bg-red-50 border-red-700 text-red-700'
        : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
    }`}
  >
    {label}
  </button>
);

const Header = ({ title }) => (
  <div className="p-3 bg-blue-50 border-b border-gray-200 text-center font-semibold text-gray-700">
    {title}
  </div>
);

const HierarchicalTable = ({ frequencies, breakdown, selectedEntity }) => {
  return (
    <div>
      {Object.entries(frequencies).map(([category, count], index) => {
        const isHighlighted = selectedEntity === category;
        const subEntities = breakdown[category] || {};
        return (
          <div key={category} className={index !== 0 ? 'border-t border-gray-200' : ''}>
            <div className={`flex justify-between p-3 font-bold ${isHighlighted ? 'bg-red-50 text-red-700' : ''}`}>
              <span>{category}</span>
              <span>{count}</span>
            </div>
            {Object.entries(subEntities).map(([name, value]) => (
              <div key={name} className={`flex justify-between px-6 py-1.5 text-sm ${isHighlighted ? 'bg-red-50 text-gray-600' : 'text-gray-500'}`}>
                <span className="truncate pr-4">{name}</span>
                <span>{value}</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

const DynamicChart = ({ frequencies, breakdown, selectedEntity }) => {
  if (selectedEntity) {
    const data = breakdown[selectedEntity] || {};
    if (Object.keys(data).length === 0) return <div className="text-center">No data available.</div>;
    const maxValue = Math.max(...Object.values(data));
    
    return (
      <div className="space-y-3">
        {Object.entries(data).map(([name, value]) => (
          <Bar key={name} label={name} value={value} maxValue={maxValue} color="bg-red-600" />
        ))}
      </div>
    );
  }

  // Overall distribution chart
  const maxValue = Math.max(...Object.values(frequencies));
  return (
    <div className="space-y-4 pt-4">
      {Object.entries(frequencies).map(([name, value]) => (
        <Bar key={name} label={name} value={value} maxValue={maxValue} color="bg-blue-500" />
      ))}
    </div>
  );
};

const Bar = ({ label, value, maxValue, color }) => (
  <div className="flex items-center gap-3 text-sm">
    <span className="w-32 text-right truncate">{label}</span>
    <div className="flex-1 bg-gray-200 rounded-full h-5">
      <div 
        className={`${color} h-5 rounded-full`}
        style={{ width: `${maxValue > 0 ? (value / maxValue) * 100 : 0}%` }}
      ></div>
    </div>
    <span className="w-8 font-semibold text-left">{value}</span>
  </div>
);


export default SummaryView;