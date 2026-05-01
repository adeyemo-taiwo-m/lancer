import { ChevronDown } from 'lucide-react';
import React from 'react'

const CustomSelect = ({ label, options = [], defaultValue, onChange, name }) => (
  <div className="space-y-2 flex flex-col">
    <label className="text-sm font-medium text-gray-700">
      {label}
    </label>

    <div className="relative">
      <select
        defaultValue={defaultValue}
        onChange={onChange}
        name={name}
        className="w-full p-3 pr-10 border border-gray-200 rounded-lg text-sm text-gray-600 bg-white cursor-pointer hover:border-gray-300 transition-colors appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-50 focus:border-indigo-500"
      >
        {/* If no options are passed, we show the defaultValue as a fallback */}
        {options.length > 0 ? (
          options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))
        ) : (
          <option value={defaultValue}>{defaultValue}</option>
        )}
      </select>

      {/* This icon sits on top of the select, so we add pointer-events-none */}
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        <ChevronDown size={16} className="text-gray-400" />
      </div>
    </div>
  </div>
);

export default CustomSelect
