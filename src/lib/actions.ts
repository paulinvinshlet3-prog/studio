
'use server';

import { convertCurrency } from '@/ai/flows/currency-conversion';

export async function getConvertedValue(amount: number, toCurrency: string): Promise<{ convertedAmount?: number; error?: string }> {
  if (toCurrency === 'INR') {
    return { convertedAmount: amount };
  }
  if (amount === 0) {
    return { convertedAmount: 0 };
  }

  try {
    const result = await convertCurrency({
      amount,
      fromCurrency: 'INR',
      toCurrency,
    });
    return result;
  } catch (error) {
    console.error('Currency conversion failed:', error);
    return { error: 'Failed to convert currency. Please try again later.' };
  }
}
