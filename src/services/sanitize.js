// removes HTML tags, dangerous protocols, event handlers, null bytes
function stripDangerous(value) {
  return value
    .replace(/\0/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/(?:javascript|vbscript|data)\s*:/gi, '')
    .replace(/on\w+\s*=/gi, '');
}

// sanitize on input (preserves spaces during typing)
export const sanitizeInput = (value) => {
  if (typeof value !== 'string') return value;
  return stripDangerous(value);
};

// sanitize on submit (strips dangerous content + trims)
export const sanitize = (value) => {
  if (typeof value !== 'string') return value;
  return stripDangerous(value).trim();
};

// prototype pollution protection
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// sanitize all string values in form data
export const sanitizeFormData = (data) => {
  const result = {};
  for (const [key, value] of Object.entries(data)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    result[key] = typeof value === 'string' ? sanitize(value) : value;
  }
  return result;
};
