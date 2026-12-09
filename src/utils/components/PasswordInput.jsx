import React, { useMemo, useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle, Check, Circle, ShieldCheck } from 'lucide-react';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_RECOMMENDED_LENGTH,
  evaluatePassword,
} from '../passwordValidation';

/**
 * Reusable accessible PasswordInput component matching LANCER's design tokens
 * and password UX standard:
 * - Supports long passwords / passphrases (up to 128 characters)
 * - Built-in Show / Hide password toggle
 * - Optional real-time strength indicator & 5-point requirements checklist
 */
const PasswordInput = ({
  id,
  name,
  label = 'Password',
  helperText = '',
  value = '',
  onChange,
  placeholder = '••••••••',
  error = '',
  autoComplete = 'current-password',
  showLeadingIcon = true,
  showStrength = false,
  showRequirements = false,
  disabled = false,
  className = '',
}) => {
  const [visible, setVisible] = useState(false);

  const evaluation = useMemo(() => evaluatePassword(value), [value]);

  return (
    <div className={className}>
      {/* Label & optional helper subtitle */}
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs sm:text-sm font-medium text-[#111827]"
        >
          {label}
        </label>
        {showStrength && value.length > 0 && evaluation.strengthLabel && (
          <span
            className={`text-xs font-semibold ${evaluation.strengthTextColor}`}
          >
            {evaluation.strengthLabel}
          </span>
        )}
      </div>

      {helperText && (
        <p className="text-xs text-slate-500 mt-0.5">{helperText}</p>
      )}

      {/* Input container */}
      <div className="mt-1.5 relative rounded-lg shadow-sm">
        {showLeadingIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-4 w-4 text-slate-500" />
          </div>
        )}

        <input
          type={visible ? 'text' : 'password'}
          name={name}
          id={id}
          value={value}
          onChange={onChange}
          disabled={disabled}
          maxLength={PASSWORD_MAX_LENGTH}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`block w-full ${
            showLeadingIcon ? 'pl-9 sm:pl-10' : 'pl-3.5'
          } ${
            error ? 'pr-16' : 'pr-10'
          } py-2.5 border ${
            error
              ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
              : 'border-gray-300 focus:ring-blue-100 focus:border-[#2255D7]'
          } rounded-lg text-xs sm:text-sm text-[#111827] placeholder-gray-400 focus:outline-none focus:ring-2 transition-all bg-white disabled:bg-gray-50 disabled:cursor-not-allowed`}
        />

        {/* Error indicator icon */}
        {error && (
          <div className="absolute inset-y-0 right-10 pr-2 flex items-center pointer-events-none">
            <AlertCircle className="h-4 w-4 text-red-500" />
          </div>
        )}

        {/* Show / Hide password toggle */}
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700 focus:outline-none cursor-pointer disabled:cursor-not-allowed"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {/* Inline validation error */}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs text-red-600"
          role="alert"
        >
          {error}
        </p>
      )}

      {/* Strength indicator bar */}
      {showStrength && value.length > 0 && (
        <div className="mt-2.5">
          <div
            className="grid grid-cols-4 gap-1.5"
            aria-label={`Password strength: ${evaluation.strengthLabel}`}
          >
            {[1, 2, 3, 4].map((segment) => (
              <div
                key={segment}
                className={`h-1.5 rounded-full transition-colors duration-200 ${
                  evaluation.score >= segment
                    ? evaluation.strengthBarColor
                    : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
          {evaluation.isCommonWeak && (
            <p className="mt-1.5 text-xs text-red-600">
              This password appears in common breach lists. Choose a unique passphrase.
            </p>
          )}
          {!evaluation.isCommonWeak && evaluation.isValid && !evaluation.isRecommendedLength && (
            <p className="mt-1.5 text-[11px] text-slate-500">
              Tip: {PASSWORD_RECOMMENDED_LENGTH}+ characters (such as a passphrase) is recommended for stronger security.
            </p>
          )}
          {!evaluation.isCommonWeak && evaluation.isValid && evaluation.isRecommendedLength && (
            <p className="mt-1.5 text-[11px] text-emerald-600 inline-flex items-center gap-1 font-medium">
              <ShieldCheck size={12} />
              Strong length ({value.length} characters)
            </p>
          )}
        </div>
      )}

      {/* Live 5-point requirements checklist (arranged horizontally with clean wrapping) */}
      {showRequirements && (
        <ul
          className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 border border-slate-200/80 p-2.5"
          aria-label="Password requirements"
        >
          {evaluation.rules.map((rule) => (
            <li
              key={rule.id}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border transition-colors ${
                rule.met
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-medium'
                  : 'bg-white border-slate-200 text-slate-500'
              }`}
            >
              {rule.met ? (
                <Check size={11} strokeWidth={2.75} className="text-emerald-600 flex-shrink-0" />
              ) : (
                <Circle size={11} className="text-slate-300 flex-shrink-0" />
              )}
              <span className="whitespace-nowrap">{rule.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PasswordInput;
