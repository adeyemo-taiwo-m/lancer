/**
 * Unified password policy & strength evaluation for LANCER.
 *
 * Rules:
 * - Minimum length: 8 characters (15+ characters recommended per modern NIST guidance)
 * - Supports long passwords & passphrases (up to 128 characters, exceeding 64+ baseline)
 * - Standard sign-up requirements:
 *   1. At least 8 characters
 *   2. One uppercase letter (A–Z)
 *   3. One lowercase letter (a–z)
 *   4. One number (0–9)
 *   5. One special character
 * - Checks against a curated list of commonly compromised passwords/patterns.
 */

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_RECOMMENDED_LENGTH = 15;
export const PASSWORD_MAX_LENGTH = 128;

const COMMON_WEAK_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  'password@1',
  'password@123',
  'p@ssword1',
  'p@ssw0rd',
  'qwerty123',
  'qwerty@123',
  '12345678',
  '123456789',
  '1234567890',
  'admin123',
  'admin@123',
  'welcome1',
  'welcome@1',
  'letmein123',
  'abc12345',
  'iloveyou1',
  'changeme1!',
]);

export const PASSWORD_RULES = [
  {
    id: 'minLength',
    label: `At least ${PASSWORD_MIN_LENGTH} characters`,
    test: (pw) => typeof pw === 'string' && pw.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: 'uppercase',
    label: 'One uppercase letter (A–Z)',
    test: (pw) => /[A-Z]/.test(pw || ''),
  },
  {
    id: 'lowercase',
    label: 'One lowercase letter (a–z)',
    test: (pw) => /[a-z]/.test(pw || ''),
  },
  {
    id: 'number',
    label: 'One number (0–9)',
    test: (pw) => /[0-9]/.test(pw || ''),
  },
  {
    id: 'special',
    label: 'One special character',
    test: (pw) => /[^A-Za-z0-9\s]/.test(pw || ''),
  },
];

export function isCommonWeakPassword(password) {
  if (!password || typeof password !== 'string') return false;
  const normalized = password.trim().toLowerCase();
  if (COMMON_WEAK_PASSWORDS.has(normalized)) return true;
  // Detect simple repeated single-character strings like "aaaaaaaa"
  if (normalized.length >= 6 && /^(.)\1+$/.test(normalized)) return true;
  return false;
}

/**
 * Evaluates password against all requirements and computes a 0–4 strength score.
 */
export function evaluatePassword(password = '') {
  const value = typeof password === 'string' ? password : '';
  const rules = PASSWORD_RULES.map((rule) => ({
    id: rule.id,
    label: rule.label,
    met: rule.test(value),
  }));

  const metCount = rules.filter((r) => r.met).length;
  const tooLong = value.length > PASSWORD_MAX_LENGTH;
  const isCommonWeak = isCommonWeakPassword(value);
  const isRecommendedLength = value.length >= PASSWORD_RECOMMENDED_LENGTH;
  const allRulesMet = metCount === PASSWORD_RULES.length;
  const isValid = allRulesMet && !tooLong && !isCommonWeak;

  // Compute 0–4 strength score (extra credit for 15+ char passphrases; penalize common weak passwords)
  let score = 0;
  if (value.length > 0) {
    if (isCommonWeak) {
      score = 1;
    } else if (isRecommendedLength && metCount >= 4) {
      score = 4;
    } else if (allRulesMet && value.length >= 12) {
      score = 4;
    } else if (allRulesMet) {
      score = 3;
    } else if (metCount >= 3 && value.length >= PASSWORD_MIN_LENGTH) {
      score = 2;
    } else {
      score = 1;
    }
  }

  const strengthLevels = [
    { label: '', barColor: 'bg-slate-200', textColor: 'text-slate-400' },
    { label: 'Weak', barColor: 'bg-red-500', textColor: 'text-red-600' },
    { label: 'Fair', barColor: 'bg-amber-500', textColor: 'text-amber-600' },
    { label: 'Good', barColor: 'bg-blue-600', textColor: 'text-blue-600' },
    { label: 'Strong', barColor: 'bg-emerald-600', textColor: 'text-emerald-600' },
  ];

  const strength = strengthLevels[score] || strengthLevels[0];

  return {
    rules,
    metCount,
    totalRules: PASSWORD_RULES.length,
    isValid,
    tooLong,
    isCommonWeak,
    isRecommendedLength,
    score,
    strengthLabel: strength.label,
    strengthBarColor: strength.barColor,
    strengthTextColor: strength.textColor,
  };
}

/**
 * Validates a newly created password and returns an error message or empty string.
 */
export function validateNewPassword(password) {
  if (!password) return 'Password is required';
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer`;
  }
  const result = evaluatePassword(password);
  if (result.isCommonWeak) {
    return 'This password is too common. Please choose a more unique password.';
  }
  if (!result.isValid) {
    const firstMissing = result.rules.find((r) => !r.met);
    return firstMissing
      ? `Password must include: ${firstMissing.label.toLowerCase()}`
      : 'Password does not meet security requirements';
  }
  return '';
}

/**
 * Validates confirm password matches the password.
 */
export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password';
  if (password !== confirmPassword) return 'Passwords do not match';
  return '';
}
