/**
 * Converts a numerical currency amount to Indian English words.
 * E.g., 15250.50 -> "Rupees Fifteen Thousand Two Hundred Fifty and Fifty Paise Only"
 */
export function numberToIndianWords(amount: number): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return "Zero Rupees Only";
  }

  const num = Math.abs(amount);
  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);

  if (integerPart === 0 && decimalPart === 0) {
    return "Zero Rupees Only";
  }

  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const convertLessThanOneThousand = (n: number): string => {
    let str = "";
    if (n >= 100) {
      str += ones[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + ones[n % 10] : "") + " ";
    } else if (n > 0) {
      str += ones[n] + " ";
    }
    return str.trim();
  };

  let result = "";

  const crore = Math.floor(integerPart / 10000000);
  let rem = integerPart % 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;
  const hundred = rem;

  if (crore > 0) {
    result += convertLessThanOneThousand(crore) + " Crore ";
  }
  if (lakh > 0) {
    result += convertLessThanOneThousand(lakh) + " Lakh ";
  }
  if (thousand > 0) {
    result += convertLessThanOneThousand(thousand) + " Thousand ";
  }
  if (hundred > 0) {
    result += convertLessThanOneThousand(hundred) + " ";
  }

  result = result.trim();
  if (!result) {
    result = "Zero";
  }

  let finalWords = `Rupees ${result}`;
  if (decimalPart > 0) {
    finalWords += ` and ${convertLessThanOneThousand(decimalPart)} Paise`;
  }
  finalWords += " Only";

  return finalWords;
}
