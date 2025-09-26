"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  PiggyBank,
  CalendarDays,
  Percent,
  Repeat,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { getConvertedValue } from "@/lib/actions";
import FDPieChart from "@/components/pie-chart";

const formSchema = z.object({
  principal: z.coerce
    .number({ invalid_type_error: "Amount must be a number." })
    .min(100, { message: "Minimum amount is 100." }),
  rate: z.coerce
    .number({ invalid_type_error: "Rate must be a number." })
    .min(0.1, { message: "Rate must be positive." })
    .max(50, { message: "Rate seems too high." }),
  period: z.coerce
    .number({ invalid_type_error: "Period must be a number." })
    .min(0.1, { message: "Period must be at least 1 month (0.1 years)." }),
  compounding: z.enum(["annually", "half-yearly", "quarterly", "monthly"]),
});

type FormValues = z.infer<typeof formSchema>;

type Result = {
  maturityAmount: number;
  interestEarned: number;
};

const currencies = ["INR", "USD", "EUR", "GBP", "JPY", "CAD", "AUD"];

export default function FdCalculator() {
  const [baseResult, setBaseResult] = useState<Result | null>(null);
  const [convertedResult, setConvertedResult] = useState<Result | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState("INR");
  const [isConverting, startConversion] = useTransition();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 100000,
      rate: 6.5,
      period: 5,
      compounding: "annually",
    },
  });

  const onSubmit = (data: FormValues) => {
    const P = data.principal;
    const r = data.rate / 100;
    const t = data.period;
    const n = {
      monthly: 12,
      quarterly: 4,
      "half-yearly": 2,
      annually: 1,
    }[data.compounding];

    const maturityAmount = P * Math.pow(1 + r / n, n * t);
    const interestEarned = maturityAmount - P;

    const newBaseResult = { maturityAmount, interestEarned };
    setBaseResult(newBaseResult);
    setConvertedResult(null);

    if (selectedCurrency !== "INR") {
      handleCurrencyChange(selectedCurrency, newBaseResult);
    }
  };

  const handleCurrencyChange = (
    currency: string,
    currentResult: Result | null = baseResult
  ) => {
    setSelectedCurrency(currency);
    if (!currentResult) return;

    if (currency === "INR") {
      setConvertedResult(null);
      return;
    }

    startConversion(async () => {
      const [maturityRes, interestRes] = await Promise.all([
        getConvertedValue(currentResult.maturityAmount, currency),
        getConvertedValue(currentResult.interestEarned, currency),
      ]);

      if (maturityRes.error || interestRes.error) {
        toast({
          variant: "destructive",
          title: "Conversion Failed",
          description:
            maturityRes.error ||
            interestRes.error ||
            "Could not convert currency.",
        });
        return;
      }
      
      if(maturityRes.convertedAmount !== undefined && interestRes.convertedAmount !== undefined) {
        setConvertedResult({
            maturityAmount: maturityRes.convertedAmount,
            interestEarned: interestRes.convertedAmount,
        });
      }
    });
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const displayResult = convertedResult || baseResult;
  const displayCurrency = convertedResult ? selectedCurrency : "INR";

  return (
    <div className="w-full max-w-6xl">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl font-headline">
          FD Calc Pro
        </h1>
        <p className="mt-3 text-lg text-foreground/80">
          Calculate your Fixed Deposit returns with ease and accuracy.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Calculator</CardTitle>
            <CardDescription>
              Enter your FD details to see the magic.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="principal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><PiggyBank size={16} /> FD Amount</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 100000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Percent size={16} /> Interest Rate (% p.a.)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 6.5" type="number" step="0.1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="period"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><CalendarDays size={16} /> FD Period (in years)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 5" type="number" step="0.1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="compounding"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Repeat size={16} /> Compounding Frequency</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select compounding frequency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="annually">Annually</SelectItem>
                          <SelectItem value="half-yearly">Half-Yearly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Calculate
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Results</CardTitle>
                            <CardDescription>Your estimated returns.</CardDescription>
                        </div>
                        <div className="w-32">
                             <Select onValueChange={(value) => handleCurrencyChange(value)} value={selectedCurrency}>
                                <SelectTrigger aria-label="Select currency">
                                    <SelectValue placeholder="Currency" />
                                </SelectTrigger>
                                <SelectContent>
                                    {currencies.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 rounded-lg bg-secondary/50">
                        <p className="text-sm text-muted-foreground">Maturity Amount</p>
                        {isConverting ? <Skeleton className="h-8 w-48 mt-1" /> :
                        <p className="text-3xl font-bold text-primary">
                            {displayResult ? formatCurrency(displayResult.maturityAmount, displayCurrency) : "—"}
                        </p>}
                    </div>
                     <div className="p-4 rounded-lg bg-accent/20">
                        <p className="text-sm text-muted-foreground">Total Interest Earned</p>
                        {isConverting ? <Skeleton className="h-8 w-40 mt-1" /> :
                        <p className="text-3xl font-bold text-accent-foreground">
                             {displayResult ? formatCurrency(displayResult.interestEarned, displayCurrency) : "—"}
                        </p>}
                    </div>
                     {displayResult && (
                      <FDPieChart
                        principal={form.getValues("principal")}
                        interest={displayResult.interestEarned}
                      />
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
