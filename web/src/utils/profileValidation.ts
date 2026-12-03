export const COMMON_DEPARTMENTS = [
  'Computer Science & Engineering (CSE)',
  'Information Technology (IT)',
  'AI & Data Science (AI & DS)',
  'AI & Machine Learning (AI & ML)',
  'Electronics & Communication (ECE)',
  'Electrical & Electronics (EEE)',
  'Mechanical Engineering (MECH)',
  'Civil Engineering (CIVIL)',
  'Cyber Security',
  'Data Science & Analytics',
  'BCA / B.Sc Computer Science',
  'MCA / M.Tech',
  'Other',
] as const;

const DUMMY_NAME_WORDS = new Set([
  'test', 'testing', 'tester', 'demo', 'user', 'username', 'admin', 'administrator',
  'guest', 'asdf', 'asdfg', 'asdfgh', 'qwer', 'qwerty', 'zxcv', 'zxcvb', 'zxcvbn',
  'hjkl', 'jklm', 'uiop', 'qaz', 'wsx', 'qazwsx', 'abcd', 'abc', 'xyz', 'aaa', 'bbb',
  'ccc', 'xxx', 'yyy', 'zzz', 'unknown', 'noname', 'none', 'null', 'undefined', 'fake',
  'random', 'student', 'hacker', 'anonymous', 'anon', 'nobody', 'temp', 'sample', 'name',
  'fullname', 'yourname', 'phantom', 'bot', 'dummy', 'spam', 'na', 'nil', 'hehe', 'haha',
  'lol', 'bro', 'dude', 'man', 'boy', 'girl', 'hi', 'hello', 'ok', 'okay', 'no', 'yes',
]);

const KEYBOARD_WALKS_5 = [
  'qwert', 'werty', 'ertyu', 'rtyui', 'tyuio', 'yuiop',
  'poiuyt', 'oiuyt', 'iuytre', 'uytre', 'ytrew', 'trewq',
  'asdfg', 'sdfgh', 'dfghj', 'fghjk', 'ghjkl',
  'lkjhg', 'kjhgf', 'jhgfd', 'hgfds', 'gfdsa',
  'zxcvb', 'xcvbn', 'cvbnm', 'mnbvc', 'nbvcx', 'bvcxz',
  'qazws', 'wsxed', 'edcrf', 'rfvtg', 'tgbyh', 'yhnuj',
];

const BLOCKED_DUMMY_PHONES = new Set([
  '9876543210',
  '9123456789',
  '8901234567',
  '7890123456',
  '6789012345',
  '9876501234',
  '9876598765',
  '9123491234',
  '9988776655',
  '8877665544',
  '7766554433',
  '6655443322',
  '9900990099',
  '9000012345',
]);

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates that a name looks like a genuine human full name rather than random gibberish,
 * keyboard mashing, numbers, or placeholder/test text.
 */
export function validateRealHumanName(rawName: string): ValidationResult {
  const trimmed = (rawName || '').trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return { isValid: false, error: 'Full name is required.' };
  }

  // Only letters, spaces, dots (initials like S. Karthik), hyphens, apostrophes
  if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(trimmed)) {
    return {
      isValid: false,
      error: 'Enter your real name using letters only (no numbers or special symbols).',
    };
  }

  const lettersOnly = trimmed.replace(/[^A-Za-z]/g, '');
  if (lettersOnly.length < 3) {
    return { isValid: false, error: 'Please enter your complete full name (at least 3 letters).' };
  }
  if (trimmed.length > 60) {
    return { isValid: false, error: 'Name is too long (maximum 60 characters).' };
  }

  const lowerFull = lettersOnly.toLowerCase();

  // Reject 3+ identical consecutive letters (e.g. "aaa", "ssss")
  if (/([a-z])\1{2,}/.test(lowerFull)) {
    return { isValid: false, error: 'Name contains invalid repeated letters. Enter your real name.' };
  }

  // Reject alternating 2-char spam (e.g. "ababab", "xyxyxy")
  if (/([a-z]{2})\1{2,}/.test(lowerFull)) {
    return { isValid: false, error: 'Please enter your genuine full name.' };
  }

  // Reject keyboard row walks (5+ chars like qwert, asdfg, zxcvb)
  for (const walk of KEYBOARD_WALKS_5) {
    if (lowerFull.includes(walk)) {
      return { isValid: false, error: 'Random keyboard characters are not allowed. Enter your real name.' };
    }
  }

  // Split into word tokens (ignoring punctuation)
  const words = trimmed
    .split(/[\s.-]+/)
    .map(w => w.replace(/[^A-Za-z]/g, ''))
    .filter(Boolean);

  if (words.length === 0) {
    return { isValid: false, error: 'Please enter a valid full name.' };
  }

  let hasSubstantialRealWord = false;

  for (const word of words) {
    const lw = word.toLowerCase();

    if (DUMMY_NAME_WORDS.has(lw)) {
      return {
        isValid: false,
        error: `"${word}" is not allowed. Please enter your real student name.`,
      };
    }

    // 1-2 letter initials/prefixes (e.g. "S", "K", "Md", "Sk") are valid if paired with a real name word
    if (lw.length <= 2) {
      continue;
    }

    // Every word >= 3 chars must contain at least one vowel (including 'y' for Indian/English names like Shyam, Nitya)
    if (!/[aeiouy]/.test(lw)) {
      return {
        isValid: false,
        error: `"${word}" does not look like a real name. Please enter your real full name.`,
      };
    }

    // Reject 5+ consecutive consonants (catches gibberish like "bcdfg", "sdfgh", "kjhgd")
    if (/[^aeiouy]{5,}/.test(lw)) {
      return {
        isValid: false,
        error: `"${word}" looks like random letters. Please enter your real full name.`,
      };
    }

    // Reject 4+ consecutive vowels (e.g. "aeiou", "aaaee")
    if (/[aeiou]{4,}/.test(lw)) {
      return {
        isValid: false,
        error: `"${word}" does not look like a real name.`,
      };
    }

    // For longer words (>= 6 chars), require at least 20% vowels so long consonant mashes don't sneak through
    const vowelCount = (lw.match(/[aeiouy]/g) || []).length;
    if (lw.length >= 6 && vowelCount / lw.length < 0.18) {
      return {
        isValid: false,
        error: `"${word}" does not look like a real name.`,
      };
    }

    // Reject a word made of just 1-2 distinct letters repeated (e.g. "xoxo", "baba" ok only if short, "babab" not)
    const uniqueLetters = new Set(lw.split('')).size;
    if (lw.length >= 5 && uniqueLetters <= 2) {
      return {
        isValid: false,
        error: `"${word}" does not look like a real name.`,
      };
    }

    hasSubstantialRealWord = true;
  }

  if (!hasSubstantialRealWord) {
    return {
      isValid: false,
      error: 'Please include your full name (not just initials).',
    };
  }

  return { isValid: true };
}

export function cleanIndianPhoneNumber(raw: string): string {
  let digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

export function isValidIndianPhoneNumber(phone: string): ValidationResult {
  const cleaned = cleanIndianPhoneNumber(phone);
  if (!cleaned) {
    return { isValid: false, error: 'Phone number is required' };
  }
  if (cleaned.length < 10) {
    return { isValid: false, error: `Enter complete 10-digit number (${cleaned.length}/10 entered)` };
  }
  if (cleaned.length > 10) {
    return { isValid: false, error: 'Enter only 10 digits (without +91/0 prefix)' };
  }
  const firstDigit = cleaned.charAt(0);
  if (!['6', '7', '8', '9'].includes(firstDigit)) {
    return { isValid: false, error: 'Must begin with 6, 7, 8, or 9 for Indian mobile numbers' };
  }
  if (/^(\d)\1{9}$/.test(cleaned) || BLOCKED_DUMMY_PHONES.has(cleaned)) {
    return { isValid: false, error: 'Dummy or test phone numbers are not allowed' };
  }
  const counts: Record<string, number> = {};
  for (const ch of cleaned) counts[ch] = (counts[ch] || 0) + 1;
  if (Object.keys(counts).length < 3 || Math.max(...Object.values(counts)) >= 7) {
    return { isValid: false, error: 'Enter your real active mobile number (invalid digit pattern)' };
  }
  let asc = 1;
  let desc = 1;
  for (let i = 1; i < cleaned.length; i++) {
    const prev = Number(cleaned[i - 1]);
    const curr = Number(cleaned[i]);
    asc = curr === (prev + 1) % 10 ? asc + 1 : 1;
    desc = prev === (curr + 1) % 10 ? desc + 1 : 1;
    if (asc >= 8 || desc >= 8) {
      return { isValid: false, error: 'Sequential dummy numbers are not allowed' };
    }
  }
  return { isValid: true };
}

export function validateDepartment(rawDept: string): ValidationResult {
  const trimmed = (rawDept || '').trim().replace(/\s+/g, ' ');
  if (!trimmed || trimmed.length < 2) {
    return { isValid: false, error: 'Please select or enter your department.' };
  }
  if (/^([a-zA-Z0-9])\1{2,}$/.test(trimmed)) {
    return { isValid: false, error: 'Please enter a valid department name.' };
  }
  return { isValid: true };
}
