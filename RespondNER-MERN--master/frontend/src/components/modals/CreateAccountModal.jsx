import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';

const CreateAccountModal = ({ isOpen, onClose, onAccountCreated }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agency, setAgency] = useState('');
  const [isAdmin, setIsAdmin] = useState(false); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleClose = () => {
    // Reset form on close
    setName('');
    setEmail('');
    setPassword('');
    setAgency('');
    setIsAdmin(false);
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('https://respondner-mern-backend.onrender.com/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: name,
          email: email,
          password: password,
          agency_name: agency,
          is_admin: isAdmin, // <-- SEND THE is_admin STATE TO THE API
        }),
      });

      const data = await response.json();

      if (response.ok) {
        onAccountCreated(); // Refresh the parent list
        handleClose();      // Close and reset the modal
      } else {
        // Handle errors from the backend (e.g., "User already exists")
        setError(data.message || 'An unknown error occurred.');
      }
    } catch (err) {
      setError('Could not connect to the server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-md rounded-lg bg-white p-6">
          <Dialog.Title className="text-xl font-bold">Create New Account</Dialog.Title>
          <p className="text-sm text-gray-500 mb-4">Complete the fields below.</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* --- FORM FIELDS --- */}
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Name" required className="w-full border rounded p-2"/>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="w-full border rounded p-2"/>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className="w-full border rounded p-2"/>
            <select value={agency} onChange={e => setAgency(e.target.value)} required className="w-full border rounded p-2 bg-white">
              <option value="" disabled>Select Agency</option>
              <option value="Agency 1">Agency 1</option>
              <option value="Agency 2">Agency 2</option>
              <option value="N/A">N/A</option>
            </select>

            {/* --- NEW CHECKBOX FOR ADMIN ROLE --- */}
            <div className="flex items-center gap-2">
              <input
                id="isAdmin"
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
              />
              <label htmlFor="isAdmin" className="text-sm text-gray-700">
                Set as Administrator account
              </label>
            </div>
            
            {/* Display error message if any */}
            {error && <p className="text-sm text-red-600">{error}</p>}

            {/* --- ACTION BUTTONS --- */}
            <div className="flex justify-end gap-4 pt-4">
              <button type="button" onClick={handleClose} className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300">Cancel</button>
              <button type="submit" disabled={isLoading} className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 disabled:bg-gray-400">
                {isLoading ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default CreateAccountModal;