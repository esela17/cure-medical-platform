const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
const persianDigits = '۰۱۲۳۴۵۶۷۸۹';

export function normalizePhone(input) {
  return input.trim().replace(/[٠-٩۰-۹]/g, digit => String(
    arabicDigits.includes(digit) ? arabicDigits.indexOf(digit) : persianDigits.indexOf(digit),
  )).replace(/[\s().-]/g, '').replace(/^00/, '+');
}

export const validPhone = phone => {
  const normalized = normalizePhone(phone);
  return /^(?:0|\+?20)(?:1[0125][0-9]{8}|[2-9][0-9]{7,8})$/.test(normalized);
};
