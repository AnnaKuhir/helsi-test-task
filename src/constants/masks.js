import IMask from 'imask';

export const UNZR_MASK = {
  mask: 'Y`M`D-X',
  blocks: {
    Y: { mask: IMask.MaskedRange, from: 1900, to: 2099, maxLength: 4 },
    M: { mask: IMask.MaskedRange, from: 1, to: 12, maxLength: 2 },
    D: { mask: IMask.MaskedRange, from: 1, to: 31, maxLength: 2 },
    X: { mask: /^[a-zA-Z0-9]{0,5}$/ },
  },
  lazy: true,
  overwrite: true,
};

export const PHONE_MASK = {
  mask: '+38 (000) 000-00-00',
  lazy: true,
  overwrite: true,
};

export const DATE_MASK = {
  mask: Date,
  pattern: 'd{.}`m{.}`Y',
  blocks: {
    d: { mask: IMask.MaskedRange, from: 1, to: 31, maxLength: 2 },
    m: { mask: IMask.MaskedRange, from: 1, to: 12, maxLength: 2 },
    Y: { mask: IMask.MaskedRange, from: 1900, to: 2099, maxLength: 4 },
  },
  format: (date) => {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = String(date.getFullYear());
    return `${dd}.${mm}.${yyyy}`;
  },
  parse: (str) => {
    const [d, m, y] = str.split('.');
    return new Date(+y, +m - 1, +d);
  },
  autofix: true,
  lazy: true,
  overwrite: true,
};
