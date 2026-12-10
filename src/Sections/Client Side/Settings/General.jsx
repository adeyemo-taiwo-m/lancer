import React, { useState, useEffect, useCallback } from 'react';
import { User, Bell, Lock, CreditCard, Globe, Shield, HelpCircle, ChevronRight } from 'lucide-react';
import { toast } from 'react-toastify';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import useAxiosPrivate from '../../../Components/axios/useAxiosPrivate';
import ChangePasswordSection from '../../../Components/Security/ChangePasswordSection';

const GeneralSettings = () => {
  const axiosPrivate = useAxiosPrivate();
  const [profileName, setProfileName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    bio: ''
  });

  const { responseData, isLoading, refetch } = useAxiosGetRequest('profile_setup');
  const populateFormData = (data) => {
    if (!data) return;
    setFormData({
      fullName: `${data.firstname || ''} ${data.lastname || ''}`.trim(),
      email: data.email || data.contact_email || '',
      phone: data.phone || '',
      location: data.location || [data.state, data.country].filter(Boolean).join(', ') || '',
      bio: data.profile_bio || data.bio || data.description || ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const nameParts = formData.fullName.trim().split(/\s+/).filter(Boolean);
      const firstname = nameParts[0] || '';
      const lastname = nameParts.slice(1).join(' ');
      const locationParts = formData.location.split(',').map((s) => s.trim()).filter(Boolean);

      const payload = {
        ...(firstname ? { firstname } : {}),
        ...(lastname ? { lastname } : {}),
        ...(formData.email.trim() ? { email: formData.email.trim(), contact_email: formData.email.trim() } : {}),
        ...(formData.bio.trim() ? { profile_bio: formData.bio.trim(), description: formData.bio.trim() } : {}),
        ...(locationParts.length >= 2
          ? { state: locationParts[0], country: locationParts.slice(1).join(', ') }
          : locationParts.length === 1
          ? { address: locationParts[0] }
          : {}),
      };

      const response = await axiosPrivate.put('profile_setup', payload);
      if (response?.data?.well_received === false) {
        throw new Error(response.data.error_message || response.data.message || 'Failed to save profile settings.');
      }

      toast.success(response?.data?.message || 'Profile settings saved successfully.');
      refetch();
    } catch (error) {
      const msg =
        error?.response?.data?.error_message ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to save settings. Please try again.';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (responseData) {
      populateFormData(responseData?.profile_data);
    }
  };

  const getInitials = useCallback(() => {
    if (responseData?.profile_data) {
      const { firstname, lastname } = responseData.profile_data;
      const first = firstname?.charAt(0) || '';
      const last = lastname?.charAt(0) || '';
      return `${first}${last}`.toUpperCase() || 'U';
    }
    return 'U';
  }, [responseData?.profile_data]);

  useEffect(() => {
    setProfileName(getInitials());
    if (responseData?.profile_data) {
      populateFormData(responseData.profile_data);
    }
  }, [getInitials, responseData?.profile_data]);

  const settingsTabs = [
    { id: 'profile', label: 'Profile Settings', icon: User, available: true },
    { id: 'security', label: 'Security', icon: Lock, available: true },
    { id: 'notifications', label: 'Notification Preferences', icon: Bell, available: false },
    { id: 'billing', label: 'Billing', icon: CreditCard, available: false },
    { id: 'preferences', label: 'Preferences', icon: Globe, available: false },
    { id: 'account', label: 'Account', icon: Shield, available: false }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gray-50 third-font flex overflow-hidden">
      {/* Settings Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="w-full px-6 py-6 lg:px-8 lg:py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Settings</h1>
            <p className="text-gray-600">Manage your account settings and preferences</p>
          </div>

          {/* Main Content Area */}
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Sidebar Navigation */}
            <div className="lg:w-72 flex-shrink-0">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
                <nav className="space-y-1">
                  {settingsTabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                          activeTab === tab.id
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <Icon size={18} className="mr-3 flex-shrink-0" />
                        <span className="flex-1 text-left truncate">{tab.label}</span>
                        {!tab.available && (
                          <span className="mr-2 px-2 py-0.5 text-[10px] font-medium rounded-full bg-gray-100 text-gray-500">
                            Soon
                          </span>
                        )}
                        <ChevronRight size={16} className={`${activeTab === tab.id ? 'text-blue-700' : 'text-gray-400'}`} />
                      </button>
                    );
                  })}
                </nav>

                {/* Help Section */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <button className="w-full flex items-center px-3 py-3 text-gray-700 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors">
                    <HelpCircle size={18} className="mr-3" />
                    <span className="flex-1 text-left">Need help?</span>
                  </button>
                  <p className="px-3 mt-2 text-xs text-gray-500">
                    Check our documentation or contact support
                  </p>
                </div>
              </div>
            </div>

            {/* Right Content Area - Takes remaining space */}
            <div className="flex-1 min-w-0">
              {activeTab === 'profile' && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  {/* Profile Picture Section */}
                  <div className="mb-8">
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Profile Picture</h3>
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-semibold text-2xl">{profileName}</span>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors">
                          Change
                        </button>
                        <button className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Profile Form */}
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Full Name */}
                      <div>
                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          id="fullName"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter your full name"
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="your.email@example.com"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Phone */}
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>

                      {/* Location */}
                      <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                          Location
                        </label>
                        <input
                          type="text"
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="San Francisco, CA"
                        />
                      </div>
                    </div>

                    {/* Bio */}
                    <div>
                      <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                        Bio
                      </label>
                      <textarea
                        id="bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        placeholder="Passionate about creating innovative digital products and services."
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
                    <button
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="px-6 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isSaving ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Saving...
                        </>
                      ) : (
                        'Save'
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && <ChangePasswordSection />}

              {/* Gated Upcoming Tabs */}
              {activeTab !== 'profile' && activeTab !== 'security' && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                  <div className="text-center py-12 max-w-md mx-auto">
                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      {activeTab === 'notifications' && <Bell size={24} className="text-blue-600" />}
                      {activeTab === 'billing' && <CreditCard size={24} className="text-blue-600" />}
                      {activeTab === 'preferences' && <Globe size={24} className="text-blue-600" />}
                      {activeTab === 'account' && <Shield size={24} className="text-blue-600" />}
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-medium mb-3">
                      Coming Soon
                    </span>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {settingsTabs.find(t => t.id === activeTab)?.label}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Workspace controls for this section are not yet enabled in your environment.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneralSettings;