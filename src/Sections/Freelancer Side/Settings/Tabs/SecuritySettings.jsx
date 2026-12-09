import React from 'react';
import ChangePasswordSection from '../../../../Components/Security/ChangePasswordSection';

const SecuritySettings = ({ onSubmitPassword = null }) => {
  return <ChangePasswordSection onSubmitPassword={onSubmitPassword} />;
};

export default SecuritySettings;
