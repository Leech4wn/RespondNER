import React, { useState, useEffect, useMemo } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';

const DashboardView = ({ timeAgo, onRefresh }) => {
  // State Management
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filterFlagged, setFilterFlagged] = useState(false);

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [selectedEntity, setSelectedEntity] = useState(null);
  // NEW: State for the date range. It holds an array [startDate, endDate].
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;

  const uniqueLocations = useMemo(() => {
    const locations = new Set(['All Locations']);
    posts.forEach(post => {
      // Look for the model's actual output format: [LOC: ...]
      const regex = /\[LOC: (.*?)\]/g;
      const matches = [...post.namedEntities.matchAll(regex)];
      matches.forEach(match => {
        if (match[1]) {
          locations.add(match[1].trim().toLowerCase());
        }
      });
    });
    // Add 'All Locations' and then sort.
    // Capitalize the first letter of each location for display, but keep the underlying value lowercase for filtering.
    const sortedLocations = Array.from(locations).map(loc => {
      if (loc === 'all locations') return 'All Locations'; // Special handling for the default
      return loc.charAt(0).toUpperCase() + loc.slice(1);
    }).sort();

    return ['All Locations', ...sortedLocations.filter(loc => loc !== 'All Locations')]; // Ensure 'All Locations' is always first
  }, [posts]);

  // Data Fetching
  const fetchPosts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // This now fetches from our database via the GET /api/posts endpoint
      const response = await fetch('http://localhost:5000/api/posts'); 
      if (!response.ok) throw new Error('Failed to fetch data');
      const data = await response.json();
      setPosts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // NEW: Function to toggle a post's flag status
  const handleToggleFlag = async (postId, currentFlagStatus) => {
    // Determine the action for the message
    const action = currentFlagStatus ? "unflag" : "flag";
    
    // Show confirmation dialog
    if (!window.confirm(`Are you sure you want to ${action} this post?`)) {
      return; // Stop execution if user cancels
    }

    try {
      const response = await fetch(`http://localhost:5000/api/posts/${postId}/flag`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) throw new Error('Failed to update flag status');
      
      const updatedPost = await response.json();

      setPosts(prevPosts => 
        prevPosts.map(post => 
          post._id === postId ? { ...post, is_flagged: updatedPost.is_flagged } : post
        )
      );
    } catch (err) {
      console.error("Error toggling flag:", err);
      setError("Failed to update flag status.");
    }
  };

  // NEW: Function to trigger NEW data fetch workflow
  const handleLocalRefresh = async () => {
    setIsRefreshing(true);
    setError(null);
    
    try {
      // Step 1: Tell our backend to go fetch new tweets.
      // The backend now does all the heavy lifting.
      const fetchResponse = await fetch('http://localhost:5000/api/posts/fetch-new', {
        method: 'POST',
      });

      if (!fetchResponse.ok) {
        throw new Error('Refresh trigger failed.');
      }
      
      const result = await fetchResponse.json();
      console.log(result.message); // Log the success message from the backend

      // Step 2: Now that the new data is in the database, re-fetch the list for display.
      await fetchPosts();

      onRefresh(); // Notify parent to update its timer

    } catch (err) {
      setError("Failed to trigger refresh workflow.");
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Filtering Logic
  useEffect(() => {
    let tempFiltered = posts;

    // Filter by search query
    if (searchQuery) {
      tempFiltered = tempFiltered.filter(post =>
        post.extractedPost.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by location
    if (selectedLocation && selectedLocation !== 'All Locations') {
      const selectedLower = selectedLocation.toLowerCase(); // Convert selected filter to lowercase
      tempFiltered = tempFiltered.filter(post => {
        const regex = /\[LOC: (.*?)\]/g;
        const matches = [...post.namedEntities.matchAll(regex)];
        // Check if any extracted location (converted to lowercase) matches the selected filter
        return matches.some(match => match[1] && match[1].trim().toLowerCase() === selectedLower);
      });
    }
    
    // Filter by entity type
    if (selectedEntity) {
      // Map the user-friendly button label to the model's output label
      const entityMap = {
        'Location': 'LOC',
        'People': 'PER',
        'Organization': 'ORG',
        'Emergency': 'SOS',
        'Needs': 'NEED' // Assuming NEED is the label for Needs
      };
      const modelEntityLabel = entityMap[selectedEntity] || selectedEntity;
      const entityQuery = `[${modelEntityLabel}:`;

      tempFiltered = tempFiltered.filter(post =>
        post.namedEntities.includes(entityQuery)
      );
    }

     // Filter by date range
    if (startDate && endDate) {
      tempFiltered = tempFiltered.filter(post => {
        const postDate = new Date(post.timestamp);
        // Ensure the post's date is on or after the start date and on or before the end date
        return postDate >= startDate && postDate <= endDate;
      });
    }

    setFilteredPosts(tempFiltered);
  }, [searchQuery, selectedLocation, selectedEntity, posts, dateRange]);

  // NEW: Helper function to format the entities per line
  const formatEntities = (entitiesString) => {
    if (!entitiesString) return entitiesString;

    // Regex Explanation:
    // \[       -> Matches literal '['
    // [A-Z]+   -> Matches UPPERCASE tag (e.g., LOC, PER)
    // :        -> Matches literal ':'
    // [^\]]+   -> Matches any character that is NOT a closing bracket ']' (captures commas inside)
    // \]       -> Matches literal ']'
    // The 'g' flag finds all occurrences in the string.
    const regex = /\[[A-Z]+:[^\]]+\]/g;
    
    const matches = entitiesString.match(regex);

    // If no bracketed entities are found, return the raw string (e.g. "No entities found")
    if (!matches) {
      return entitiesString;
    }

    return (
      <div className="flex flex-col gap-1">
        {matches.map((entity, index) => (
          <span key={index} className="whitespace-normal">
            {entity}
          </span>
        ))}
      </div>
    );
  };
  
  // UI Components
  const FilterButton = ({ label }) => {
    const isSelected = selectedEntity === label;
    return (
      <button
        onClick={() => setSelectedEntity(isSelected ? null : label)}
        className={`px-4 py-1.5 border rounded text-sm font-semibold transition ${
          isSelected
            ? 'bg-red-50 border-red-700 text-red-700'
            : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
        }`}
      >
        {label}
      </button>
    );
  };
  
  return (
    <div className="flex flex-col h-full">
      {/* Header & Filters */}
      <header className="bg-white border-b border-gray-200">
        <div className="p-4 flex items-center gap-4">
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder="Search by keyword"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <svg className="w-5 h-5 absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>

          {/* --- NEW: The DatePicker Component --- */}
          <div className="relative w-70">
            <DatePicker
              selectsRange={true}
              startDate={startDate}
              endDate={endDate}
              onChange={(update) => {
                setDateRange(update);
              }}
              isClearable={true}
              placeholderText="Select Date Range"
              className="w-full h-10 px-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          
          <select
            value={selectedLocation}
            onChange={e => setSelectedLocation(e.target.value)}
            className="w-48 h-10 px-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            {uniqueLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
          </select>

        </div>
        <div className="p-4 flex items-center gap-4 border-t border-gray-200">
          <span className="font-semibold text-gray-600">Filter Entities by:</span>
          <FilterButton label="Location" />
          <FilterButton label="People" />
          <FilterButton label="Organization" />
          <FilterButton label="Emergency" />
          <FilterButton label="Needs" />
        </div>
      </header>

      {/* Data Table */}
      <main className="flex-1 p-4 overflow-y-auto">
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <table className="w-full text-left">
            <thead className="bg-blue-50">
              <tr>
                <th className="p-3 font-semibold text-gray-700">Timestamp</th>
                <th className="p-3 font-semibold text-gray-700 w-2/5">Extracted Post</th>
                <th className="p-3 font-semibold text-gray-700 w-2/5">Named Entities</th>
                <th className="p-3 font-semibold text-gray-700">Flag</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="4" className="text-center p-8">Loading...</td></tr>
              ) : error ? (
                <tr><td colSpan="4" className="text-center p-8 text-red-500">{error}</td></tr>
              ) : filteredPosts.length === 0 ? (
                <tr><td colSpan="4" className="text-center p-8">No matching posts found.</td></tr>
              ) : (
                filteredPosts.map((post, index) => (
                  <tr key={index} className="border-t border-gray-200">
                    <td className="p-3 align-top">{format(new Date(post.timestamp), 'yyyy-MM-dd HH:mm')}</td>
                    <td className="p-3 align-top">{post.extractedPost}</td>
                    <td className="p-3 align-top">{formatEntities(post.namedEntities)}</td>
                    <td className="p-3 align-top">{post.is_flagged ? '🚩' : ''}
                      <button
                        onClick={() => handleToggleFlag(post._id, post.is_flagged)}
                        className={`px-3 py-2 rounded text-sm ${
                          post.is_flagged 
                            ? 'bg-red-500 text-white hover:bg-red-600' 
                            : 'bg-gray-200 text-gray-700 hover:bg-red-300'
                        }`}
                      ></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* --- Footer with updated Refresh button --- */}
      <footer className="bg-white p-4 border-t border-gray-200 flex items-center justify-between">
        <span className="text-gray-600">
          Last Update: {timeAgo}
        </span>
        <button
          onClick={handleLocalRefresh}
          disabled={isRefreshing}
          className="px-4 py-2 bg-red-700 text-white rounded-md flex items-center gap-2 hover:bg-red-800 disabled:bg-gray-400"
        >
          {isRefreshing ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l5 5M20 20l-5-5" /></svg>
          )}
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </footer>
    </div>
  );
};

export default DashboardView;