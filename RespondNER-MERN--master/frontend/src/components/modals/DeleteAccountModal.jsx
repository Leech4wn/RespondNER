import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';

const DeleteAccountModal = ({ isOpen, onClose, selectedIds, onDeleteSuccess }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleClose = () => {
    setError(''); // Reset error on close
    onClose();
  };
  
  const handleDelete = async () => {
    setIsDeleting(true);
    setError('');

    try {
      // Convert the Set of IDs to an Array for the JSON body
      const idsToDelete = Array.from(selectedIds);

      const response = await fetch('https://respondner-mern-backend.onrender.com/api/users', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: idsToDelete }), // Send the IDs in the request body
      });

      const data = await response.json();

      if (response.ok) {
        onDeleteSuccess(); // Refresh the parent list
        handleClose();     // Close the modal
      } else {
        setError(data.message || 'Failed to delete accounts.');
      }
    } catch (err) {
      setError('Could not connect to the server.');
    } finally {
      setIsDeleting(false);
    }
  };

  const count = selectedIds.size;
  const accountText = count === 1 ? 'account' : 'accounts';

  // Don't render if the modal isn't open
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-sm rounded-lg bg-white p-6 text-center">
          <Dialog.Title className="text-xl font-bold text-gray-800">
            Confirm Deletion
          </Dialog.Title>
          <p className="mt-2 text-gray-600">
            Are you sure you want to delete {count} selected {accountText}? This action cannot be undone.
          </p>
          
          {/* Display error message if any */}
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
          
          <div className="mt-6 flex justify-center gap-4">
            <button onClick={handleClose} disabled={isDeleting} className="px-6 py-2 rounded bg-gray-200 hover:bg-gray-300 disabled:bg-gray-200">
              No
            </button>
            <button onClick={handleDelete} disabled={isDeleting} className="px-6 py-2 rounded bg-red-600 text-white hover:bg-red-700 disabled:bg-gray-400">
              {isDeleting ? 'Deleting...' : 'Yes'}
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default DeleteAccountModal;