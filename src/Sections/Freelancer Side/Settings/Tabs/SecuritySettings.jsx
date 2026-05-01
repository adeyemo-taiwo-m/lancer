import { Eye, EyeOff } from 'lucide-react';
import React, { useState } from 'react'

const SecuritySettings = () => {

    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: ""
    })

    // Track visibility states separately for each field to avoid toggling all inputs
    const [showPasswords, setShowPasswords] = useState({
        currentPassword: false,
        newPassword: false,
        confirmNewPassword: false
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Refactored toggleDisplayPassword function
    const toggleDisplayPassword = (field) => {
        setShowPasswords(prev => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Security Settings</h3>
            <p className="text-sm text-gray-500 mb-8">Manage your account security and privacy.</p>

            <div className="space-y-6">
                <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-6">Change Password</h4>

                    <div className="space-y-6 max-w-4xl">
                        {/* Current Password Field */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label htmlFor='currentPassword' className="text-sm font-medium text-gray-700">Current Password</label>
                                <div className="relative flex items-center">
                                    <input
                                        name='currentPassword'
                                        id='currentPassword'
                                        type={showPasswords.currentPassword ? "text" : "password"}
                                        value={formData.currentPassword}
                                        placeholder=""
                                        onChange={handleInputChange}
                                        className="w-full p-3 pr-12 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleDisplayPassword('currentPassword')}
                                        className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none"
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPasswords.currentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div></div>
                        </div>

                        {/* New Password Field */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label htmlFor='newPassword' className="text-sm font-medium text-gray-700">New Password</label>
                                <div className="relative flex items-center">
                                    <input
                                        type={showPasswords.newPassword ? "text" : "password"}
                                        placeholder=""
                                        name='newPassword'
                                        id='newPassword'
                                        value={formData.newPassword}
                                        onChange={handleInputChange}
                                        className="w-full p-3 pr-12 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleDisplayPassword('newPassword')}
                                        className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none"
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPasswords.newPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div></div>
                        </div>

                        {/* Confirm New Password Field */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label htmlFor='confirmNewPassword' className="text-sm font-medium text-gray-700">Confirm New Password</label>
                                <div className="relative flex items-center">
                                    <input
                                        type={showPasswords.confirmNewPassword ? "text" : "password"}
                                        name='confirmNewPassword'
                                        id='confirmNewPassword'
                                        value={formData.confirmNewPassword}
                                        placeholder=""
                                        onChange={handleInputChange}
                                        className="w-full p-3 pr-12 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleDisplayPassword('confirmNewPassword')}
                                        className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none"
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPasswords.confirmNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div></div>
                        </div>
                    </div>
                </div>

                {/* Update Button */}
                <div className="pt-4">
                    <button
                        onClick={() => {
                            console.log(formData)
                        }}
                        className="px-6 py-3 bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                        Update Password
                    </button>
                </div>
            </div>
        </div>
    )
}

export default SecuritySettings;