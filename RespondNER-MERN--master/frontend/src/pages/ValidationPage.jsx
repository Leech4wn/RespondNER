import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext'; // To check if user is admin

const ValidationPage = () => {
  const { user } = useAuth();
  const [flaggedPosts, setFlaggedPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState('');

  // Function to fetch flagged posts
  const fetchFlaggedPosts = async () => {
    setIsLoading(true);
    setError(null);
    setMessage('');
    try {
      const response = await fetch('http://localhost:5000/api/posts/flagged');
      if (!response.ok) throw new Error('Failed to fetch flagged posts');
      const data = await response.json();
      setFlaggedPosts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.is_admin) {
      fetchFlaggedPosts();
    }
  }, [user]);

  // Function to unflag a post (moves it back to the DashboardView)
  const handleUnflagPost = async (postId) => {
    if (!user || !user.is_admin) return;

    // Show confirmation dialog
    if (!window.confirm("Are you sure you want to unflag this post? It will be moved back to the main dashboard.")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/posts/${postId}/flag`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to unflag post');
      
      setFlaggedPosts(prevPosts => prevPosts.filter(post => post._id !== postId));
      setMessage('Post unflagged successfully!');
    } catch (err) {
      setError(err.message);
      setMessage('');
    }
  };

  // Function to delete a post
  const handleDeletePost = async (postId) => {
    if (!user || !user.is_admin) return;

    if (window.confirm('Are you sure you want to permanently delete this post? This action cannot be undone.')) {
      try {
        const response = await fetch(`http://localhost:5000/api/posts/${postId}`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete post');
        
        // Remove the deleted post from the local state
        setFlaggedPosts(prevPosts => prevPosts.filter(post => post._id !== postId));
        setMessage('Post deleted successfully!');
      } catch (err) {
        setError(err.message);
        setMessage('');
      }
    }
  };

  if (!user || !user.is_admin) {
    return <div className="p-8 text-center text-red-500">Access Denied. Only administrators can view this page.</div>;
  }

  return (
    <div className="flex flex-col h-full bg-gray-100">
      <header className="bg-white p-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800">Flagged Posts for Validation</h2>
        {message && <div className="mt-2 text-green-600">{message}</div>}
        {error && <div className="mt-2 text-red-500">{error}</div>}
      </header>

      <main className="flex-1 p-4 overflow-y-auto">
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <table className="w-full text-left">
            <thead className="bg-red-100">
              <tr>
                <th className="p-3 font-semibold text-gray-700">Timestamp</th>
                <th className="p-3 font-semibold text-gray-700 w-2/5">Extracted Post</th>
                <th className="p-3 font-semibold text-gray-700 w-2/5">Named Entities</th>
                <th className="p-3 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="4" className="text-center p-8">Loading flagged posts...</td></tr>
              ) : flaggedPosts.length === 0 ? (
                <tr><td colSpan="4" className="text-center p-8">No posts currently flagged for review.</td></tr>
              ) : (
                flaggedPosts.map(post => (
                  <tr key={post._id} className="border-t border-gray-200">
                    <td className="p-3 align-top">{format(new Date(post.timestamp), 'yyyy-MM-dd HH:mm')}</td>
                    <td className="p-3 align-top">{post.extractedPost}</td>
                    <td className="p-3 align-top">{post.namedEntities}</td>
                    <td className="p-3 align-top flex flex-col space-y-2">
                      <button 
                        onClick={() => handleUnflagPost(post._id)}
                        className="px-3 py-1 text-sm bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                      >
                        Unflag
                      </button>
                      <button 
                        onClick={() => handleDeletePost(post._id)}
                        className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default ValidationPage;