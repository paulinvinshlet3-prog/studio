// CurrencyConversion story implementation.
'use server';
/**
 * @fileOverview Currency conversion flow for displaying FD maturity amount and interest earned in a selected currency.
 *
 * - convertCurrency - A function that handles the currency conversion process.
 * - ConvertCurrencyInput - The input type for the convertCurrency function.
 * - ConvertCurrencyOutput - The return type for the convertCurrency function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertCurrencyInputSchema = z.object({
  amount: z.number().describe('The amount to convert.'),
  fromCurrency: z.string().describe('The original currency.'),
  toCurrency: z.string().describe('The target currency.'),
});
export type ConvertCurrencyInput = z.infer<typeof ConvertCurrencyInputSchema>;

const ConvertCurrencyOutputSchema = z.object({
  convertedAmount: z.number().describe('The converted amount in the target currency.'),
});
export type ConvertCurrencyOutput = z.infer<typeof ConvertCurrencyOutputSchema>;

export async function convertCurrency(input: ConvertCurrencyInput): Promise<ConvertCurrencyOutput> {
  return convertCurrencyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'convertCurrencyPrompt',
  input: {schema: ConvertCurrencyInputSchema},
  output: {schema: ConvertCurrencyOutputSchema},
  prompt: `You are a currency conversion expert.

  Convert the given amount from the original currency to the target currency.

  Amount: {{{amount}}}
  From Currency: {{{fromCurrency}}}
  To Currency: {{{toCurrency}}}

  Return only the converted amount as a number.
  Do not include any extra text or explanation.
  `,
});

const convertCurrencyFlow = ai.defineFlow(
  {
    name: 'convertCurrencyFlow',
    inputSchema: ConvertCurrencyInputSchema,
    outputSchema: ConvertCurrencyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      convertedAmount: parseFloat(output!.convertedAmount.toString()),
    };
  }
);
