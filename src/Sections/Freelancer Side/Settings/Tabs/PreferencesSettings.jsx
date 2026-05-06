import React, { useState } from 'react'
import ThemeOption from '../Components/ThemeOption'
import CustomSelect from '../Components/CustomSelect'

const PreferencesSettings = () => {

    const [formData, setFormData] = useState({
        language: "English",
        timeZone: "Pacific Time (US & Canada)",
        currency: "USD - US Dollar",
        theme: "light"
    })

    // Handler for CustomSelect components
    const handleSelectChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handler for ThemeOption components
    const handleThemeChange = (themeValue) => {
        setFormData(prev => ({
            ...prev,
            theme: themeValue
        }));
    };

    return (
        <div className="flex-1 bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
            <section className="mb-10">
                <div className="my-6">
                    <h2 className="text-lg font-bold text-gray-900">Preferences</h2>
                </div>
                <div className="space-y-6">
                    <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Language & Region</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <CustomSelect
                            onChange={(value) => handleSelectChange('language', value)}
                            name="language"
                            label="Language"
                            defaultValue="English"
                            value={formData.language}
                        />
                        <CustomSelect
                            onChange={(value) => handleSelectChange('timeZone', value)}
                            name="timeZone"
                            label="Time Zone"
                            defaultValue="Pacific Time (US & Canada)"
                            value={formData.timeZone}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <CustomSelect
                            onChange={(value) => handleSelectChange('currency', value)}
                            name="currency"
                            label="Currency"
                            defaultValue="USD - US Dollar"
                            value={formData.currency}
                        />
                    </div>
                </div>
            </section>

            <hr className="my-10 border-gray-100" />

            <section>
                <h2 className="text-lg font-bold text-gray-900 mb-2">Appearance Settings</h2>
                <p className="text-gray-400 text-sm mb-8">Customize the look and feel of the platform.</p>

                <h3 className="text-sm font-medium text-gray-900 mb-4">Theme</h3>

                <div className="flex flex-wrap gap-6">
                    <ThemeOption
                        label="Light"
                        value="light"
                        active={formData.theme === 'light'}
                        onChange={handleThemeChange}
                        dots={['#F59E0B', '#EF4444', '#22C55E']}
                    />

                    <ThemeOption
                        label="Dark"
                        value="dark"
                        isDark
                        active={formData.theme === 'dark'}
                        onChange={handleThemeChange}
                        dots={['#F59E0B', '#EF4444', '#22C55E']}
                    />
                </div>
            </section>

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

export default PreferencesSettings;