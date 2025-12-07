import React, { useState, useEffect } from 'react';
import { Dialog } from '@headlessui/react';

const UpdateAccountModal = ({ isOpen, onClose, account, onAccountUpdated }) => {
  // --- Form State ---
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [agency, setAgency] = useState('');
  const [password, setPassword] = useState(''); // Optional: only to change password
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Pre-fill form when a new 'account' prop is received
  useEffect(() => {
    if (account) {
      setName(account.username);
      setEmail(account.email);
      setAgency(account.agency_name || '');
      setIsAdmin(account.is_admin || false);
      setPassword(''); // Always clear password for security
    }
  }, [account]);

  const handleClose = () => {
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Prepare the data payload. Only include password if user typed one.
    const payload = {
      username: name,
      email: email,
      agency_name: agency,
      is_admin: isAdmin,
    };
    if (password) {
      payload.password = password;
    }

    try {
      const response = await fetch(`https://respondner-mern-backend.onrender.com/api/users/${account._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        onAccountUpdated(); // Refresh the parent list
        handleClose();      // Close the modal
      } else {
        setError(data.message || 'An unknown error occurred.');
      }
    } catch (err) {
      setError('Could not connect to the server.');
    } finally {
      setIsLoading(false);
    }
  };

  // Don't render anything if the modal isn't open or no account is provided
  if (!isOpen || !account) return null;

  return (
    <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-md rounded-lg bg-white p-6">
          <Dialog.Title className="text-xl font-bold">Update Account Information</Dialog.Title>
          <p className="text-sm text-gray-500 mb-4">Edit the details below and save.</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Name" required className="w-full border rounded p-2"/>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="w-full border rounded p-2"/>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="New Password (leave blank to keep)" className="w-full border rounded p-2"/>
            <select value={agency} onChange={e => setAgency(e.target.value)} required className="w-full border rounded p-2 bg-white">
              <option value="" disabled>Select Agency</option>
              <option value="Agency 1">Agency 1</option>
              <option value="Agency 2">Agency 2</option>
              <option value="N/A">N/A</option>
            </select>
            
            <div className="flex items-center gap-2">
              <input
                id="updateIsAdmin"
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
              />
              <label htmlFor="updateIsAdmin" className="text-sm text-gray-700">Set as Administrator account</label>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            
            <div className="flex justify-end gap-4 pt-4">
              <button type="button" onClick={handleClose} className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300">Cancel</button>
              <button type="submit" disabled={isLoading} className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400">
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default UpdateAccountModal;