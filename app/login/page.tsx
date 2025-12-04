"use client";

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Define the component for the login page.
 * @returns {JSX.Element} The login page component.
 */
const LoginPage: React.FC = () => {
  const router = useRouter();
  // State for form inputs (TypeScript ensures types)
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  /**
   * Handle the form submission logic.
   * @param {FormEvent} e The form event.
   */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.ok) {
        // Login successful — redirect to dashboard
        router.push('/dashboard');
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (err) {
      console.error('Login error', err);
      alert('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Outer container: Light background and centered content
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Header with logos */}
      {/* <div className="flex justify-between items-center mb-8 px-4 max-w-2xl mx-auto w-full"> */}
        {/* <div className="text-2xl font-bold text-gray-800">NIBSTT</div> */}
        <h1 className="text-center text-2xl font-bold text-gray-800 mb-4">BVN Verification Portal</h1>
        {/* <div className="text-lg font-semibold text-blue-600">BVN</div> */}
      {/* </div> */}

      {/* Login Form Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-12 px-8 shadow-lg rounded-lg">
          {/* Info Message */}
          <div className="bg-blue-100 border border-blue-300 text-blue-800 px-4 py-3 rounded mb-8">
            <p className="text-center text-sm">
              Please login with your Staff email and Password.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Username/Email Input */}
            <div>
              <div className="flex items-center border border-gray-300 rounded-lg bg-white">
                <div className="flex items-center justify-center w-12 h-12 bg-gray-50 border-r border-gray-300">
                  <svg className="w-6 h-6 text-green-700" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                  </svg>
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Username"
                  className="w-full px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="flex items-center border border-gray-300 rounded-lg bg-white">
                <div className="flex items-center justify-center w-12 h-12 bg-gray-50 border-r border-gray-300">
                  <svg className="w-6 h-6 text-green-700" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-4 rounded-lg text-white font-semibold text-lg transition-colors ${
                  loading
                    ? 'bg-green-400 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 focus:outline-none'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Logging in...
                  </span>
                ) : (
                  'Login'
                )}
              </button>
            </div>

            {/* Forgot Password Link */}
            <div className="text-center">
              <a href="#" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                Forgot password?
              </a>
            </div>
          </form>

          {/* Disclaimer */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-center text-xs text-gray-600 leading-relaxed">
              NIBSS accepts no liability for the verification of the intended customer's identity
              or for the consequences of any actions taken on the basis of the information
              provided, through the platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
