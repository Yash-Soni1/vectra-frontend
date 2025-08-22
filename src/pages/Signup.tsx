import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import image2 from '@/assets/image2.avif'

export default function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const { error } = await supabase.auth.signUp({ email, password });

    if (error) {
      setError(error.message);
      return;
    }

    // Show toast for verification email sent
    toast.success(
      'Signup successful! Please check your email to verify your account.'
    );

    // Optionally, navigate or wait for user to verify email
    // For now, navigating right after signup
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen w-full">
      {/* Left side: signup form */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white">
        <div className="w-full max-w-md p-10 shadow-lg rounded-lg">
          <h2 className="text-3xl font-semibold mb-8 text-gray-800 text-center">
            Create Account
          </h2>

          {error && (
            <p className="mb-6 text-red-600 font-medium border border-red-300 bg-red-100 rounded-md p-3 text-center">
              {error}
            </p>
          )}

          <form onSubmit={handleSignup} className="flex flex-col space-y-6">
            <input
              type="email"
              placeholder="Email"
              className="px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-md font-semibold shadow-md transition"
            >
              Sign Up
            </button>
          </form>

          <p className="mt-6 text-center text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:underline font-semibold">
              Login
            </Link>
          </p>
        </div>
      </div>

      {/* Right side: image container (add your image here) */}
      <div
        className="hidden md:block md:w-1/2 relative bg-cover bg-center"
        style={{
          backgroundImage: `url(${image2})`,
        }}
      >
        <div className="absolute inset-0 bg-black opacity-50"></div>
      </div>
    </div>
  );
}
