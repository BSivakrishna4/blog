import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaPen, FaSignOutAlt, FaUser } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-primary-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold tracking-tight">BlogSphere</Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/create" className="flex items-center gap-1 hover:underline text-sm">
                <FaPen /> New Post
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-sm hover:underline">Admin</Link>
              )}
              <div className="relative">
                <button onClick={() => setOpen(!open)} className="flex items-center gap-1 text-sm">
                  <FaUser /> {user.name}
                </button>
                {open && (
                  <div className="absolute right-0 mt-2 w-40 bg-white text-gray-800 rounded shadow-lg z-10">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-sm"
                    >
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm hover:underline">Login</Link>
              <Link to="/register" className="bg-white text-primary-600 px-3 py-1 rounded text-sm font-medium hover:bg-gray-100">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
