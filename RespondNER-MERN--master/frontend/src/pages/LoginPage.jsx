import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  // State for form inputs and loading status
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Handle the form submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        login(data.user);
        navigate('/dashboard');
      } else {
        // Login failed
        alert(data.message || 'Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Could not connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const GlowingButton = ({ text, onClick, type = 'button' }) => (
    <button
      type={type}
      onClick={onClick}
      disabled={isLoading}
      className="group relative h-14 min-w-[180px] px-10 rounded-lg bg-[#a61c1c] text-white font-bold text-lg shadow-md hover:bg-[#E62629] pressed:bg-[#9B2C3A] disabled:bg-gray-400 transition-all duration-200"
    >
      <div className="absolute inset-0 rounded-lg bg-red-400 opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-50"></div>
      <span className="relative">
        {text === 'Log In' && isLoading ? (
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
        ) : (
          text
        )}
      </span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex">
      {/* Left Panel: The Form */}
      <div className="flex-1 flex items-center justify-center p-10">
        <div className="max-w-lg w-full">
          <img
            src="/assets/respondnerlogo.png"
            alt="RespondNER Logo"
            className="w-80 mb-5"
          />
          <h1 className="text-2xl font-semibold text-gray-800 mb-8">
            Log in to track and respond to emergencies
          </h1>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-lg font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Write your Email"
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-lg font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Write Your Password"
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
              />
            </div>

            <div className="flex items-center space-x-6 pt-4">
              <GlowingButton text="Log In" type="submit" />
              <GlowingButton text="Can’t Sign in?" onClick={() => alert("Contact your system administrator.")} />
            </div>
          </form>
        </div>
      </div>

      {/* Right Panel: The Info Section */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-12 bg-gradient-to-b from-[#E62629] to-[#9B2C3A] text-white">
        <div className="max-w-md">
          <h2 className="text-5xl font-bold leading-tight mb-8">
            From Taglish posts to targeted rescue—RespondNER delivers
          </h2>
          <p className="text-2xl opacity-90 leading-normal mb-8">
            An AI-powered system that analyzes Taglish disaster-related social media posts to identify key people, places, and urgent needs.
          </p>
          <Link
            to="/learn-more"
            className="group relative inline-block text-2xl font-semibold border-2 border-white rounded-md px-8 py-4 transition-all duration-300 hover:bg-white/10 hover:border-white hover:shadow-lg hover:shadow-white/20"
          >
            Learn more
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;