import { ERRORS } from '../constants/errors';

// regex patterns
const UKR_NAME_RE = /^[А-ЩЬЮЯҐЄІЇа-щьюяґєії'ʼ\-\s]+$/;
const RNOKPP_RE = /^\d{10}$/;
const PHONE_RE = /^\+38\s?\(0\d{2}\)\s?\d{3}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UNZR_RE = /^\d{8}-[a-zA-Z0-9]{5}$/;
const DATE_RE = /^(\d{2})\.(\d{2})\.(\d{4})$/;
const PASSPORT_BOOK_RE = /^[А-ЩЬЮЯҐЄІЇа-щьюяґєії]{2}\d{6}$/;
const ID_CARD_RE = /^\d{9}$/;
const OTHER_DOC_RE = /^[А-ЩЬЮЯҐЄІЇа-щьюяґєії]{3}\d{5,9}$/;

// parse DD.MM.YYYY to Date, null if invalid
function parseDate(str) {
  const match = DATE_RE.exec(str);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const date = new Date(+yyyy, +mm - 1, +dd);
  const isValid = date.getDate() === +dd && date.getMonth() === +mm - 1 && date.getFullYear() === +yyyy;
  return isValid ? date : null;
}

const isEmpty = (value) => !value || !value.trim();

// RNOKPP checksum algorithm (Ukrainian tax ID)
function isValidRnokppChecksum(rnokpp) {
  const digits = rnokpp.split('').map(Number);
  const primaryWeights = [-1, 5, 7, 9, 4, 6, 10, 5, 7];
  let sum = primaryWeights.reduce((acc, weight, i) => acc + weight * digits[i], 0);
  let checkDigit = sum % 11;
  if (checkDigit === 10) {
    const secondaryWeights = [-7, 11, 13, 17, 19, 23, 29, 31, 37];
    sum = secondaryWeights.reduce((acc, weight, i) => acc + weight * digits[i], 0);
    checkDigit = sum % 11;
    if (checkDigit === 10) checkDigit = 0;
  }
  return digits[9] === checkDigit;
}

// first 5 digits = days since 01.01.1900
function getRnokppBirthDate(rnokpp) {
  const daysSince1900 = parseInt(rnokpp.slice(0, 5), 10);
  if (daysSince1900 < 1) return null;
  return new Date(1900, 0, daysSince1900);
}

// 9th digit: odd = male, even = female
function getRnokppSex(rnokpp) {
  return parseInt(rnokpp[8], 10) % 2 === 1 ? 'male' : 'female';
}

// field-level validators

export const required = (value) =>
  isEmpty(value) ? ERRORS.REQUIRED : undefined;

export const requiredSelect = (value) =>
  !value ? ERRORS.SELECT_REQUIRED : undefined;

export const validateName = (value) => {
  if (isEmpty(value)) return ERRORS.REQUIRED;
  const trimmed = value.trim();
  if (trimmed.length < 2) return ERRORS.NAME_TOO_SHORT;
  if (!UKR_NAME_RE.test(trimmed)) return ERRORS.INVALID_NAME;
  return undefined;
};

export const validateRnokpp = (value) => {
  if (isEmpty(value)) return ERRORS.REQUIRED;
  const trimmed = value.trim();
  if (!RNOKPP_RE.test(trimmed)) return ERRORS.INVALID_RNOKPP;
  if (!isValidRnokppChecksum(trimmed)) return ERRORS.INVALID_RNOKPP_CHECKSUM;
  return undefined;
};

// date format enforced by IMask, only business rules here
export const validateBirthDate = (value) => {
  if (isEmpty(value) || value.length < 10) return ERRORS.REQUIRED;
  const date = parseDate(value.trim());
  if (!date) return ERRORS.REQUIRED;
  if (date > new Date()) return ERRORS.FUTURE_DATE;
  const ageInYears = (Date.now() - date.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  if (ageInYears > 150) return ERRORS.INVALID_BIRTH_DATE;
  return undefined;
};

export const requiredDate = (value) => {
  if (isEmpty(value) || value.length < 10) return ERRORS.REQUIRED;
  const date = parseDate(value.trim());
  if (!date) return ERRORS.REQUIRED;
  if (date > new Date()) return ERRORS.FUTURE_DATE;
  return undefined;
};

export const validatePhone = (value, isRequired = false) => {
  if (isEmpty(value)) return isRequired ? ERRORS.REQUIRED : undefined;
  if (!PHONE_RE.test(value.trim())) return ERRORS.INVALID_PHONE;
  return undefined;
};

export const validateEmail = (value, isRequired = false) => {
  if (isEmpty(value)) return isRequired ? ERRORS.REQUIRED : undefined;
  if (!EMAIL_RE.test(value.trim())) return ERRORS.INVALID_EMAIL;
  return undefined;
};

export const validateSecret = (value) => {
  if (isEmpty(value)) return ERRORS.REQUIRED;
  if (value.trim().length < 6) return ERRORS.SECRET_TOO_SHORT;
  return undefined;
};

// YYYYMMDD-XXXXX format
export const validateUnzr = (value) => {
  if (isEmpty(value)) return undefined;
  const trimmed = value.trim();
  if (!UNZR_RE.test(trimmed)) return ERRORS.INVALID_UNZR;
  const year = +trimmed.slice(0, 4);
  const month = +trimmed.slice(4, 6);
  const day = +trimmed.slice(6, 8);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return ERRORS.INVALID_UNZR;
  }
  return undefined;
};

export const validateDocNumber = (value, documentType) => {
  if (isEmpty(value)) return ERRORS.REQUIRED;
  const trimmed = value.trim();
  switch (documentType) {
    case 'passport_book':
      return PASSPORT_BOOK_RE.test(trimmed) ? undefined : ERRORS.INVALID_PASSPORT_BOOK;
    case 'id_card':
      return ID_CARD_RE.test(trimmed) ? undefined : ERRORS.INVALID_ID_CARD;
    default:
      return OTHER_DOC_RE.test(trimmed) ? undefined : ERRORS.INVALID_DOC_NUMBER;
  }
};

// cross-field validation
export const validateForm = (values) => {
  const errors = {};

  // contact method requires email or phone
  if (values.contactMethod === 'email') {
    if (isEmpty(values.email)) errors.email = ERRORS.REQUIRED;
    else if (!EMAIL_RE.test(values.email.trim())) errors.email = ERRORS.INVALID_EMAIL;
  }
  if (values.contactMethod === 'phone') {
    if (isEmpty(values.phone)) errors.phone = ERRORS.REQUIRED;
    else if (!PHONE_RE.test(values.phone.trim())) errors.phone = ERRORS.INVALID_PHONE;
  }

  // RNOKPP required when toggle is off
  if (!values.noRnokpp && isEmpty(values.rnokpp)) {
    errors.rnokpp = ERRORS.REQUIRED;
  }

  // RNOKPP cross-checks (only when valid)
  const rnokppTrimmed = (values.rnokpp || '').trim();
  const isRnokppComplete = !values.noRnokpp
    && !isEmpty(values.rnokpp)
    && RNOKPP_RE.test(rnokppTrimmed)
    && isValidRnokppChecksum(rnokppTrimmed);

  if (isRnokppComplete) {
    // RNOKPP vs birth date
    if (!errors.rnokpp && !isEmpty(values.birthDate) && values.birthDate.length >= 10) {
      const birthDate = parseDate(values.birthDate.trim());
      const rnokppBirthDate = getRnokppBirthDate(rnokppTrimmed);
      if (birthDate && rnokppBirthDate) {
        const datesMismatch = birthDate.getFullYear() !== rnokppBirthDate.getFullYear()
          || birthDate.getMonth() !== rnokppBirthDate.getMonth()
          || birthDate.getDate() !== rnokppBirthDate.getDate();
        if (datesMismatch) {
          errors.rnokpp = ERRORS.RNOKPP_BIRTH_DATE_MISMATCH;
        }
      }
    }

    // RNOKPP vs sex
    if (!errors.rnokpp && values.sex) {
      if (getRnokppSex(rnokppTrimmed) !== values.sex) {
        errors.rnokpp = ERRORS.RNOKPP_SEX_MISMATCH;
      }
    }
  }

  // UNZR date vs birth date
  const unzrTrimmed = (values.unzr || '').trim();
  if (UNZR_RE.test(unzrTrimmed) && !isEmpty(values.birthDate) && values.birthDate.length >= 10) {
    const birthDate = parseDate(values.birthDate.trim());
    if (birthDate) {
      const unzrYear = +unzrTrimmed.slice(0, 4);
      const unzrMonth = +unzrTrimmed.slice(4, 6);
      const unzrDay = +unzrTrimmed.slice(6, 8);
      if (birthDate.getFullYear() !== unzrYear || birthDate.getMonth() + 1 !== unzrMonth || birthDate.getDate() !== unzrDay) {
        errors.unzr = ERRORS.UNZR_BIRTH_DATE_MISMATCH;
      }
    }
  }

  // issue date must be after birth date
  if (!isEmpty(values.issueDate) && values.issueDate.length >= 10 && !isEmpty(values.birthDate) && values.birthDate.length >= 10) {
    const issueDate = parseDate(values.issueDate.trim());
    const birthDate = parseDate(values.birthDate.trim());
    if (issueDate && birthDate && issueDate < birthDate) {
      errors.issueDate = ERRORS.ISSUE_BEFORE_BIRTH;
    }
  }

  // expiry date must be after issue date
  if (!isEmpty(values.issueDate) && !isEmpty(values.expiryDate)) {
    const issueDate = parseDate(values.issueDate.trim());
    const expiryDate = parseDate(values.expiryDate.trim());
    if (issueDate && expiryDate && expiryDate <= issueDate) {
      errors.expiryDate = ERRORS.EXPIRY_BEFORE_ISSUE;
    }
  }

  // doc number depends on doc type
  if (values.documentType && !isEmpty(values.docNumber)) {
    const docError = validateDocNumber(values.docNumber, values.documentType);
    if (docError) errors.docNumber = docError;
  }

  return errors;
};
