import React, { useState } from 'react';
import { toast } from 'react-toastify';
import useAxiosPrivate from '../axios/useAxiosPrivate';
import PasswordInput from '../../utils/components/PasswordInput';
import {
  evaluatePassword,
  validateConfirmPassword,
  validateNewPassword,
} from '../../utils/passwordValidation';

/**
 * Shared Change Password section used by both Freelancer Security Settings
 * and Client / Workspace Settings Security tab (PRD 4.1 & 4.3).
 *
 * Defaults to calling POST /api/change_password ({ old_password, new_password })
 * when no custom `onSubmitPassword` handler is provided.
 */
const ChangePasswordSection = ({ onSubmitPassword = null }) => {
  const axiosPrivate = useAxiosPrivate();
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.currentPassword) {
      nextErrors.currentPassword = 'Current password is required';
    }

    const newPwError = validateNewPassword(formData.newPassword);
    if (newPwError) {
      nextErrors.newPassword = newPwError;
    } else if (
      formData.currentPassword &&
      formData.newPassword === formData.currentPassword
    ) {
      nextErrors.newPassword =
        'New password must be different from your current password';
    }

    const confirmError = validateConfirmPassword(
      formData.newPassword,
      formData.confirmNewPassword
    );
    if (confirmError) {
      nextErrors.confirmNewPassword = confirmError;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (typeof onSubmitPassword === 'function') {
        await onSubmitPassword({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        });
      } else {
        const response = await axiosPrivate.post('change_password', {
          old_password: formData.currentPassword,
          new_password: formData.newPassword,
        });
        if (response?.data?.well_received === false) {
          throw new Error(
            response.data.error_message ||
              response.data.message ||
              'Failed to update password.'
          );
        }
      }
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
      setErrors({});
      toast.success('Password updated successfully');
    } catch (error) {
      const msg =
        error?.response?.data?.error_message ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update password. Please try again.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordEval = evaluatePassword(formData.newPassword);

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-6 sm:p-8 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-1.5">Security Settings</h3>
      <p className="text-sm text-gray-500 mb-8">
        Manage your account security and update your password.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-xl" noValidate>
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-4">
            Change Password
          </h4>

          <div className="space-y-5">
            <PasswordInput
              id="currentPassword"
              name="currentPassword"
              label="Current Password"
              value={formData.currentPassword}
              onChange={handleInputChange}
              error={errors.currentPassword}
              autoComplete="current-password"
              showLeadingIcon={false}
            />

            <PasswordInput
              id="newPassword"
              name="newPassword"
              label="New Password"
              helperText="Use at least 8 characters (15+ characters recommended)."
              value={formData.newPassword}
              onChange={handleInputChange}
              error={errors.newPassword}
              autoComplete="new-password"
              showLeadingIcon={false}
              showStrength={true}
              showRequirements={true}
            />

            <PasswordInput
              id="confirmNewPassword"
              name="confirmNewPassword"
              label="Confirm New Password"
              value={formData.confirmNewPassword}
              onChange={handleInputChange}
              error={errors.confirmNewPassword}
              autoComplete="new-password"
              showLeadingIcon={false}
            />
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting || (formData.newPassword.length > 0 && !passwordEval.isValid)}
            className="px-6 py-2.5 bg-[#2255D7] text-white text-sm font-semibold rounded-lg hover:bg-[#1447e6] transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePasswordSection;
