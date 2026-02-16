const STORAGE_KEY = 'persona_form_draft';

export const loadDraft = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const saveDraft = (values) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
};

export const clearDraft = () => {
  localStorage.removeItem(STORAGE_KEY);
};
