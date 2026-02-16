export const DOCUMENT_TYPES = [
  { value: '', label: '-- Вибрати --' },
  { value: 'additional_protection', label: 'Посвідчення особи, яка потребує додаткового захисту' },
  { value: 'id_card', label: 'Паспорт (ID-картка)' },
  { value: 'passport_book', label: 'Паспорт (книжечка)' },
  { value: 'permanent_residence', label: 'Посвідка на постійне проживання в Україні' },
  { value: 'refugee', label: 'Посвідка біженця' },
  { value: 'residence_permit', label: 'Посвідка на проживання' },
  { value: 'temporary_certificate', label: 'Тимчасове посвідчення громадянина України' },
];

export const SEX_OPTIONS = [
  { value: '', label: '-- Вибрати --' },
  { value: 'male', label: 'Чоловіча' },
  { value: 'female', label: 'Жіноча' },
];

export const CONTACT_METHODS = [
  { value: '', label: '-- Вибрати --' },
  { value: 'email', label: 'Електронною поштою' },
  { value: 'phone', label: 'Телефоном' },
];
