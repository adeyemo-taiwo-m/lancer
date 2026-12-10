import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Mail, Info } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Email address is required');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(trimmed)) {
      setError('Please enter a valid email address');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="flex justify-center items-center bg-[#F9FAFB] min-h-screen w-full p-4 sm:p-6 md:p-8 third-font">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg border border-gray-100 p-6 sm:p-8">
        <div className="flex justify-center mb-5">
          <div className="p-3 h-14 w-14 bg-white border-2 border-[#E5E7EB] rounded-full flex items-center justify-center">
            <div className="p-2 bg-[#2255D7] rounded-full flex items-center justify-center">
              <KeyRound className="text-white" size={18} />
            </div>
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-xl font-semibold text-gray-900">Reset your password</h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            Enter your account email for password recovery instructions.
          </p>
        </div>

        {submitted ? (
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-900 space-y-2 mb-6">
            <div className="flex items-start gap-2.5">
              <Info size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Self-service email reset is not yet enabled</p>
                <p className="mt-1 text-blue-800/90 text-xs leading-relaxed">
                  Automated password reset emails for <strong>{email.trim()}</strong> are pending backend activation. Please contact your workspace administrator to reset your credentials—or update your password under <strong>Settings → Security</strong> once signed in.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mb-6" noValidate>
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-gray-800">
                Email Address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-500" />
                </div>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="user@example.com"
                  className={`block w-full pl-9 pr-3 py-2.5 border ${
                    error ? 'border-red-400' : 'border-gray-300'
                  } rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                />
              </div>
              {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-md text-sm font-medium text-white bg-[#2255D7] hover:bg-[#1447e6] transition-colors cursor-pointer"
            >
              Continue
            </button>
          </form>
        )}

        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
