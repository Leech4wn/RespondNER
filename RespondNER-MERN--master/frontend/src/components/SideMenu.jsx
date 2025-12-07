// --- SideMenu Component ---
// In a larger app, this would be in its own file (e.g., src/components/SideMenu.jsx)
const SideMenu = ({ user, selectedIndex, onSelectItem }) => {
  const NavItem = ({ index, title, children }) => {
    const isSelected = selectedIndex === index;
    return (
      <button
        onClick={() => onSelectItem(index)}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
          isSelected
            ? 'bg-white text-red-700 shadow-md'
            : 'bg-transparent text-white hover:bg-white/10'
        }`}
      >
        {children}
        <span className="font-semibold">{title}</span>
      </button>
    );
  };
  
  return (
    <aside className="w-64 bg-red-800 text-white p-6 flex flex-col space-y-4">
      {/* User Profile */}
      <div className="flex items-center space-x-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-800" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
        </div>
        <div>
          <p className="font-bold text-lg">{user.username}</p>
          <p className="text-sm opacity-70">{user.is_admin ? 'Admin' : 'Responder'}</p>
        </div>
      </div>
      
      {/* Navigation */}
      <NavItem index={0} title="Dashboard" />
      <NavItem index={1} title="Summary" />
      <NavItem index={2} title="About us" />
      {user.is_admin && <NavItem index={3} title="Accounts" />}
      {user.is_admin && <NavItem index={4} title="Validation" />}
      
      <div className="flex-grow"></div> {/* Spacer */}
      
      <NavItem index={5} title="Sign Out" />
    </aside>
  );
};

export default SideMenu;