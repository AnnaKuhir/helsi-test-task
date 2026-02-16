// DD.MM.YYYY -> ISO 8601
export const toIso = (dateStr) => {
  if (!dateStr) return dateStr;
  const [dd, mm, yyyy] = dateStr.split('.');
  return new Date(Date.UTC(+yyyy, +mm - 1, +dd)).toISOString();
};
