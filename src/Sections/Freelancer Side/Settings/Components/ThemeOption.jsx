import React from 'react'

const ThemeOption = ({ label, value, active, onChange, isDark = false, dots = [] }) => (
  <label className="block">
    {/* Visually hidden radio input for functional form handling */}
    <input
      type="radio"
      name="theme-selection"
      value={value}
      checked={active}
      onChange={() => onChange(value)}
      className="sr-only" // Tailwind utility to hide but keep accessible
    />

    <div
      className={`w-64 border-2 rounded-xl overflow-hidden cursor-pointer transition-all ${active
        ? 'border-indigo-600 ring-4 ring-indigo-50'
        : 'border-gray-100 hover:border-gray-200'
        }`}
    >
      <div className="p-4 flex items-center gap-3 border-b border-gray-50 bg-white">
        {/* Custom Styled Radio Indicator */}
        <div
          className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${active ? 'border-indigo-600' : 'border-gray-300'
            }`}
        >
          {active && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
        </div>

        <span className="text-sm font-medium text-gray-700">{label}</span>
      </div>

      {/* Visual Preview Section */}
      <div className={`h-24 p-4 ${isDark ? 'bg-[#111827]' : 'bg-gray-50'}`}>
        <div className="flex gap-1.5 mb-3">
          {dots.map((color, i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <div
          className={`h-full rounded-t-lg ${isDark ? 'bg-[#1F2937]' : 'bg-white shadow-sm'
            }`}
        />
      </div>
    </div>
  </label>
);

export default ThemeOption
