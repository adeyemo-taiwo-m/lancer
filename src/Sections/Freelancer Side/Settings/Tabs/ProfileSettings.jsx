import { Camera, Mail, MapPin, Phone, UserPenIcon } from 'lucide-react';
import React, { useEffect, useState } from 'react'

const ProfileSettings = () => {

    const [formData, setFormData] = useState({
        profilePhoto: null,
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        location: ''
    })


    const [previewUrl, setPreviewUrl] = useState(null);

    const handleInputChange = (e) => {
        const { name, files, value } = e.target;

        if (files && files.length > 0) {
            const file = files[0];
            setFormData(prev => ({
                ...prev,
                [name]: file
            }));

            // Generate an object URL for the preview
            const objectUrl = URL.createObjectURL(file);

            // Clean up the previous object URL to avoid memory leaks
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
            setPreviewUrl(objectUrl);
        }
        else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    // Cleanup object URL when component unmounts
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);


    return (
        <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Profile Settings</h3>
            <p className="text-sm text-gray-500 mb-8">Update your personal information and profile details.</p>

            {/* Profile Photo Section */}
            <div className="mb-10 pb-8 border-b border-gray-50">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Profile Photo</h4>
                <p className="text-xs text-gray-400 mb-6">Upload a new profile picture</p>

                <div className="flex items-center gap-6">
                    <label htmlFor='profilePhoto' className="relative">
                        <div className="w-20 overflow-hidden h-20 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
                            {!formData.profilePhoto ? <span className="text-white font-bold text-2xl " ><UserPenIcon /></span> : <img src={previewUrl} />}
                            {/* Should recieve this photo url from backend; and other data too */}

                        </div>
                        <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white border-2 border-white hover:bg-blue-700 transition-colors shadow-sm">
                            <Camera size={14} />
                        </button>

                        <input type="file" name='profilePhoto' onChange={handleInputChange} accept='image/*' hidden id="profilePhoto" />
                    </label>
                    <label htmlFor="profilePhoto">
                        <div className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm">
                            Change Photo
                        </div>
                    </label>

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
                        placeholder='San Francisco, CA'
                        value={formData.location || ''}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
                    />
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6 border-t border-gray-50">
                <button onClick={() => {
                    console.log(formData)
                }}
                    className="px-6 py-3 bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                    Save Changes
                </button>
                <button className="px-6 py-3 border border-gray-200 text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm">
                    Cancel
                </button>
            </div>
        </div>
    )
}

export default ProfileSettings
