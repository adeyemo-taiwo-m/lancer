import React, { useState } from 'react';
import { User, Bell, Shield, Settings, Camera, Mail, Phone, MapPin, Menu, X, ShieldCheck, CreditCard } from 'lucide-react'; // Import Menu and X icons
import CustomSelect from './Components/CustomSelect';
import ThemeOption from './Components/ThemeOption';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // State for mobile menu
  const [selectedTheme, setSelectedTheme] = useState('light');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: 'San Francisco, CA'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const settingsTabs = [
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      description: 'Update your personal information and profile details.'
    },
    {
      id: 'account',
      label: 'Account',
      icon: ShieldCheck,
      description: 'Manage your account settings and preferences'
    },
    {
      id: 'billing',
      label: 'Billing',
      icon: CreditCard,
      description: 'Manage your billing settings and preferences'
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      description: 'Manage your notification preferences and alerts.'
    },
    {
      id: 'security',
      label: 'Security',
      icon: Shield,
      description: 'Configure your security settings and privacy options.'
    },
    {
      id: 'preferences',
      label: 'Preferences',
      icon: Settings,
      description: 'Customize your application preferences and display options.'
    }
  ];



  const renderProfileSettings = () => (
    <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-2">Profile Settings</h3>
      <p className="text-sm text-gray-500 mb-8">Update your personal information and profile details.</p>

      {/* Profile Photo Section */}
      <div className="mb-10 pb-8 border-b border-gray-50">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">Profile Photo</h4>
        <p className="text-xs text-gray-400 mb-6">Upload a new profile picture</p>

        <div className="flex items-center gap-6">
          <label htmlFor='profilePhoto' className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-2xl">B</span>
            </div>
            <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white border-2 border-white hover:bg-blue-700 transition-colors shadow-sm">
              <Camera size={14} />
            </button>
            {/* value={"profilePhoto"} */}
            <input type="file"  accept='image/*' hidden id="profilePhoto" />
          </label>
          <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm">
            Change Photo
          </button>
        </div>
      </div>

      {/* Personal Information */}
      <div className="space-y-6 max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName || ''}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName || ''}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Mail size={16} className="text-gray-400" />
            Email Address
          </label>
          <input
            type="email"
            name="email"
            value={formData.email || ''}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Phone size={16} className="text-gray-400" />
            Phone Number
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone || ''}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
          />
        </div>

        <div className="flex flex-col gap-2 mb-10">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <MapPin size={16} className="text-gray-400" />
            Location
          </label>
          <input
            type="text"
            name="location"
            value={formData.location || ''}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-6 border-t border-gray-50">
        <button className="px-6 py-3 bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
          Save Changes
        </button>
        <button className="px-6 py-3 border border-gray-200 text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm">
          Cancel
        </button>
      </div>
    </div>
  );


  const renderNotificationSettings = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-2">Notification Settings</h3>
      <p className="text-gray-600 mb-6">Manage your notification preferences and alerts.</p>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-gray-900">Email Notifications</h4>
            <p className="text-sm text-gray-600">Receive notifications via email</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-gray-900">Push Notifications</h4>
            <p className="text-sm text-gray-600">Receive push notifications on your device</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-gray-900">SMS Notifications</h4>
            <p className="text-sm text-gray-600">Receive SMS alerts for important updates</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-2">Security Settings</h3>
      <p className="text-sm text-gray-500 mb-8">Manage your account security and privacy.</p>

      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-6">Change Password</h4>

          <div className="space-y-6 max-w-4xl">
            {/* Current Password Field - narrower layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">Current Password</label>
                <input
                  type="password"
                  placeholder=""
                  className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
                />
              </div>
              <div></div> {/* Empty spacer for the right column */}
            </div>

            {/* New Password Field */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">New Password</label>
                <input
                  type="password"
                  placeholder=""
                  className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
                />
              </div>
              <div></div> {/* Empty spacer for the right column */}
            </div>

            {/* Confirm New Password Field */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
                <input
                  type="password"
                  placeholder=""
                  className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
                />
              </div>
              <div></div> {/* Empty spacer for the right column */}
            </div>
          </div>
        </div>

        {/* Update Button */}
        <div className="pt-4">
          <button className="px-6 py-3 bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
  const renderBillingSettings = () => (


    <div className="bg-white p-8 max-w-5xl">
      {/* Page Header */}
      <h2 className="text-2xl font-bold text-gray-900 mb-8">Billing Settings</h2>

      {/* Current Plan Section */}
      <div className="mb-8 ">
        <p className="text-sm font-medium text-gray-700 mb-3">Current Plan</p>
        <div className="flex bg-[#E5E7EB] justify-between items-center border border-gray-100 rounded-xl p-6 border-groove">
          <div className=''>
            <h3 className="text-lg font-bold text-gray-900">Business Pro</h3>
            <p className="text-sm text-gray-400 mt-0.5">For growing businesses and teams</p>
          </div>
          <div className="text-lg font-bold text-gray-900">$49/mo</div>
        </div>
      </div>

      {/* Payment Method Section */}
      <div className="mb-10">
        <p className="text-sm font-medium text-gray-700 mb-3">Payment Method</p>
        <div className="flex justify-between items-center border border-gray-100 rounded-xl p-6 bg-white shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <CreditCard size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">Visa ending in 4242</p>
              <p className="text-xs text-gray-400 mt-0.5">Expires 12/2024</p>
            </div>
          </div>
          <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
            Edit
          </button>
        </div>
      </div>

      {/* Billing History Section */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-3">Billing History</p>
        <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm bg-white">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="text-xs font-semibold text-gray-400 border-b border-gray-50">
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Amount</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              <tr>
                <td className="py-4 px-6 text-gray-700">Oct 1, 2025</td>
                <td className="py-4 px-6 text-gray-700">$49.00</td>
                <td className="py-4 px-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                    Paid
                  </span>
                </td>
                <td className="py-4 px-6 text-right">
                  <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                    View Receipt
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

  );

  const renderPreferencesSettings = () => (
    <div className="flex-1 bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
      <section className="mb-10">
        <div className="my-6">
          <h2 className="text-lg font-bold text-gray-900">Preferences</h2>
        </div>
        <div className="space-y-6 ">
          <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Language & Region</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CustomSelect label="Language" defaultValue="English" />
            <CustomSelect label="Time Zone" defaultValue="Pacific Time (US & Canada)" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CustomSelect label="Currency" defaultValue="USD - US Dollar" />
          </div>
        </div>
      </section>

      <hr className="my-10 border-gray-100" />

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-2">Appearance Settings</h2>
        <p className="text-gray-400 text-sm mb-8">Customize the look and feel of the platform.</p>

        <h3 className="text-sm font-medium text-gray-900 mb-4">Theme</h3>
        <div className="flex flex-wrap gap-6">


          <div className="flex flex-wrap gap-6">
            <ThemeOption
              label="Light"
              value="light"
              active={selectedTheme === 'light'}
              onChange={setSelectedTheme}
              dots={['#F59E0B', '#EF4444', '#22C55E']}
            />

            <ThemeOption
              label="Dark"
              value="dark"
              isDark
              active={selectedTheme === 'dark'}
              onChange={setSelectedTheme}
              dots={['#F59E0B', '#EF4444', '#22C55E']}
            />
          </div>

        </div>
      </section>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileSettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'security':
        return renderSecuritySettings();
      case 'preferences':
        return renderPreferencesSettings();
      case 'billing':
        return renderBillingSettings();
      default:
        return renderProfileSettings();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 bg-white basic-font min-h-screen">
      {/* Mobile Menu Toggle Button */}
      <div className="lg:hidden flex justify-end mb-4">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Left Sidebar - Settings Navigation */}
      {/* Added responsive classes: hidden on mobile by default, flex when menu is open, lg:flex for large screens */}
      <div className={`w-full lg:w-64 bg-white rounded-lg border border-gray-200 p-4 h-fit shadow-sm ${isMobileMenuOpen ? 'block' : 'hidden'} lg:block`}>
        <nav className="space-y-2">
          {settingsTabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsMobileMenuOpen(false); // Close menu on tab selection
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === tab.id
                  ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <IconComponent size={20} className={activeTab === tab.id ? 'text-blue-700' : 'text-gray-400'} />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right Content Area */}
      {/* Show content area on mobile only if the menu is closed OR on large screens */}
      <div className={`flex-1 ${isMobileMenuOpen ? 'hidden' : 'block'} lg:block`}>
        {renderContent()}
      </div>
    </div>
  );
};

export default SettingsPage;