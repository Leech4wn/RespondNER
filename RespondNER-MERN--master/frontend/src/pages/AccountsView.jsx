import React, { useState, useEffect, useMemo } from 'react';
import CreateAccountModal from '../components/modals/CreateAccountModal';
import UpdateAccountModal from '../components/modals/UpdateAccountModal';
import DeleteAccountModal from '../components/modals/DeleteAccountModal';

// Icons for the buttons
const AddIcon = () => <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const DeleteIcon = () => <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>;
const UpdateIcon = () => <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>;

const AccountsView = () => {
  // State Management
  const [allAccounts, setAllAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAgency, setSelectedAgency] = useState('All');
  const [selectedAccountIds, setSelectedAccountIds] = useState(new Set());

  // --- NEW: State to control modal visibility ---
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [accountToUpdate, setAccountToUpdate] = useState(null);

  // Data Fetching
  const fetchAccounts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/users');
      const data = await response.json();
      setAllAccounts(data);
    } catch (err) {
      setError('Failed to fetch accounts');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  // Client-side filtering
  const filteredAccounts = useMemo(() => {
    return allAccounts.filter(account => {
      const agencyMatches = selectedAgency === 'All' || account.agency_name === selectedAgency;
      const searchMatches = searchQuery === '' ||
        account.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        account.email.toLowerCase().includes(searchQuery.toLowerCase());
      return agencyMatches && searchMatches;
    });
  }, [allAccounts, searchQuery, selectedAgency]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allIds = new Set(filteredAccounts.map(acc => acc._id));
      setSelectedAccountIds(allIds);
    } else {
      setSelectedAccountIds(new Set());
    }
  };

  const handleSelectOne = (id) => {
    const newSelection = new Set(selectedAccountIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedAccountIds(newSelection);
  };
  
  const handleDelete = () => {
    if (selectedAccountIds.size === 0) {
      alert("No accounts selected for deletion.");
      return;
    }
    // TODO: Connect to popups
    alert(`Delete functionality for IDs: ${Array.from(selectedAccountIds).join(', ')}`);
  };

  // --- NEW: Handlers to open modals ---
  const handleOpenCreateModal = () => setIsCreateModalOpen(true);
  
  const handleOpenUpdateModal = () => {
    if (selectedAccountIds.size !== 1) {
      alert('Please select exactly one account to update.');
      return;
    }
    const idToUpdate = selectedAccountIds.values().next().value;
    const account = allAccounts.find(acc => acc._id === idToUpdate);
    setAccountToUpdate(account);
    setIsUpdateModalOpen(true);
  };
  
  const handleOpenDeleteModal = () => {
    if (selectedAccountIds.size === 0) {
      alert('No accounts selected for deletion.');
      return;
    }
    setIsDeleteModalOpen(true);
  };
  
  // --- This is the callback for when a modal action is successful ---
  const handleActionSuccess = () => {
    fetchAccounts(); // Refresh the data
    setSelectedAccountIds(new Set()); // Clear selections
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <header className="py-2 w-full bg-red-800 text-center text-white text-2xl font-bold">
        Account Records
      </header>

      {/* Action Bar */}
      <div className="p-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder="Search by name or email"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 border rounded-md"
            />
             <svg className="w-5 h-5 absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <select 
            value={selectedAgency}
            onChange={e => setSelectedAgency(e.target.value)}
            className="h-10 px-3 border rounded-md"
          >
            <option value="All">All Agencies</option>
            <option value="Agency 1">Agency 1</option>
            <option value="Agency 2">Agency 2</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleOpenCreateModal} className="flex items-center bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"><AddIcon />Add new</button>
          <button onClick={handleOpenDeleteModal} className="flex items-center bg-red-700 text-white px-4 py-2 rounded-md hover:bg-red-800"><DeleteIcon />Delete</button>
          <button onClick={handleOpenUpdateModal} className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"><UpdateIcon />Update</button>
        </div>
      </div>

      {/* Table Area */}
      <div className="flex-1 p-4 overflow-auto">
        <table className="w-full bg-white border-collapse text-sm">
          <thead className="sticky top-0 bg-gray-100">
            <tr>
              <th className="p-3 border"><input type="checkbox" onChange={handleSelectAll} /></th>
              <th className="p-3 border text-left font-semibold">Account</th>
              <th className="p-3 border text-left font-semibold">Agency Name</th>
              <th className="p-3 border text-left font-semibold">Email Address</th>
              <th className="p-3 border text-left font-semibold">Name</th>
              <th className="p-3 border text-left font-semibold">Password</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan="6" className="text-center p-8">Loading accounts...</td></tr>
            ) : filteredAccounts.map(account => (
              <tr key={account._id} className="hover:bg-gray-50">
                <td className="p-3 border text-center"><input type="checkbox" checked={selectedAccountIds.has(account._id)} onChange={() => handleSelectOne(account._id)} /></td>
                <td className="p-3 border">{account.is_admin ? 'Admin' : 'Responder'}</td>
                <td className="p-3 border">{account.agency_name || 'N/A'}</td>
                <td className="p-3 border">{account.email}</td>
                <td className="p-3 border">{account.username}</td>
                <td className="p-3 border">••••••••</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

       {/* --- NEW: Add the modals to the JSX. They are hidden by default. --- */}
      <CreateAccountModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onAccountCreated={handleActionSuccess}
      />
      
      <UpdateAccountModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        account={accountToUpdate}
        onAccountUpdated={handleActionSuccess}
      />
      
      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        selectedIds={selectedAccountIds}
        onDeleteSuccess={handleActionSuccess}
      />

    </div>
  );
};

export default AccountsView;