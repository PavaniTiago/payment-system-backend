export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateDocument = (document: string): boolean => {
  const cleanDoc = document.replace(/\D/g, '');
  return cleanDoc.length === 11 || cleanDoc.length === 14;
};

export const validatePhone = (phone: string): boolean => {
  const cleanPhone = phone.replace(/\D/g, '');
  return cleanPhone.length >= 10 && cleanPhone.length <= 11;
};

export const validateCreditCard = (cardNumber: string): boolean => {
  const cleanNumber = cardNumber.replace(/\D/g, '');
  if (cleanNumber.length < 13 || cleanNumber.length > 19) {
    return false;
  }

  let sum = 0;
  let isEven = false;
  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber.charAt(i), 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
};

export const validateCVV = (cvv: string): boolean => {
  const cleanCVV = cvv.replace(/\D/g, '');
  return cleanCVV.length === 3 || cleanCVV.length === 4;
};

export const validateExpiryDate = (month: number, year: number): boolean => {
  if (month < 1 || month > 12) {
    return false;
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear) {
    return false;
  }

  if (year === currentYear && month < currentMonth) {
    return false;
  }

  return true;
};

export const validateAmount = (amount: number): boolean => {
  return amount > 0 && Number.isFinite(amount);
};

export const generateBoletoNumber = (): string => {
  const bankCode = '001';
  const random = Math.floor(Math.random() * 10000000000000).toString().padStart(13, '0');
  return `${bankCode}${random}`;
};

export const generateBarCode = (boletoNumber: string, amount: number, dueDate: Date): string => {
  const bankCode = boletoNumber.substring(0, 3);
  const currencyCode = '9';
  const amountStr = Math.floor(amount * 100).toString().padStart(10, '0');
  const dueDateFactor = Math.floor((dueDate.getTime() - new Date('1997-10-07').getTime()) / (1000 * 60 * 60 * 24));

  return `${bankCode}${currencyCode}${dueDateFactor}${amountStr}${boletoNumber.substring(3)}`;
};

export const generatePixQRCode = (pixKey: string, amount: number): string => {
  return `00020126${pixKey.length.toString().padStart(2, '0')}${pixKey}5204000053039865802BR5913${amount.toFixed(2)}6304`;
};
