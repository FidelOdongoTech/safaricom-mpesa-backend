import React, { useState, useEffect, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';

const PaymentPlanBuilder = ({ recommendedPlan, customerSummary, onPlanCreate }) => {
  const [planDetails, setPlanDetails] = useState(recommendedPlan);
  const totalDebt = customerSummary.outstandingDebt;

  useEffect(() => {
    setPlanDetails(recommendedPlan);
  }, [recommendedPlan]);

  const handleFrequencyChange = (e) => {
    const newFrequency = e.target.value;
    let installments = 1;
    if (newFrequency === 'daily') installments = 45;
    if (newFrequency === 'weekly') installments = 8;
    if (newFrequency === 'monthly') installments = 3;

    const newAmount = totalDebt / installments;
    
    const newEndDate = new Date();
    if (newFrequency === 'daily') newEndDate.setDate(newEndDate.getDate() + installments);
    if (newFrequency === 'weekly') newEndDate.setDate(newEndDate.getDate() + installments * 7);
    if (newFrequency === 'monthly') newEndDate.setMonth(newEndDate.getMonth() + installments);

    setPlanDetails({
      repayment_frequency: newFrequency,
      amount_per_installment: newAmount.toFixed(2),
      start_date: new Date().toISOString().split('T')[0],
      end_date: newEndDate.toISOString().split('T')[0],
    });
  };

  const handleAmountChange = (e) => {
    const newAmount = parseFloat(e.target.value) || 0;
    if (newAmount <= 0) return;

    const installments = Math.ceil(totalDebt / newAmount);
    const newEndDate = new Date();

    if (planDetails.repayment_frequency === 'daily') newEndDate.setDate(newEndDate.getDate() + installments);
    if (planDetails.repayment_frequency === 'weekly') newEndDate.setDate(newEndDate.getDate() + installments * 7);
    if (planDetails.repayment_frequency === 'monthly') newEndDate.setMonth(newEndDate.getMonth() + installments);

    setPlanDetails(prev => ({
      ...prev,
      amount_per_installment: newAmount,
      end_date: newEndDate.toISOString().split('T')[0]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onPlanCreate({ ...planDetails, customerId: customerSummary.id });
  };

  const affordability = useMemo(() => {
    const dailyEquivalentPayment = planDetails.repayment_frequency === 'daily' ? planDetails.amount_per_installment :
                                   planDetails.repayment_frequency === 'weekly' ? planDetails.amount_per_installment / 7 :
                                   planDetails.amount_per_installment / 30;
    const idealDailyPayment = (totalDebt * 0.1) / 30;
    let score = (idealDailyPayment / dailyEquivalentPayment) * 50;
    if (score > 100) score = 100;
    if (score < 10) score = 10;
    return score;
  }, [planDetails, totalDebt]);

  if (!planDetails) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-6 mt-6">
      <h2 className="text-xl font-semibold text-foreground mb-4">Step 2: Customize and Create Payment Plan</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-muted-foreground">Repayment Frequency</label>
            <div className="relative mt-1">
              <select name="repayment_frequency" value={planDetails.repayment_frequency} onChange={handleFrequencyChange} className="appearance-none w-full px-3 py-2 border border-border bg-background rounded-md">
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground">Amount per Installment (KES)</label>
            <input type="number" step="0.01" name="amount_per_installment" value={planDetails.amount_per_installment || ''} onChange={handleAmountChange} className="mt-1 block w-full px-3 py-2 border border-border bg-background rounded-md"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground">Projected End Date</label>
            <input type="date" name="end_date" value={planDetails.end_date} readOnly className="mt-1 block w-full px-3 py-2 border border-border bg-muted rounded-md cursor-not-allowed"/>
          </div>
        </div>
        <div className="space-y-2">
            <label className="block text-sm font-medium text-muted-foreground">Plan Affordability</label>
            <div className="w-full bg-muted rounded-full h-2.5">
                <div className={`h-2.5 rounded-full ${affordability > 66 ? 'bg-success' : affordability > 33 ? 'bg-warning' : 'bg-error'}`} style={{ width: `${affordability}%` }}></div>
            </div>
            <p className="text-xs text-muted-foreground">This meter estimates the ease of repayment for the customer. Higher is better.</p>
        </div>
        <div className="flex justify-end pt-4">
          <button type="submit" className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90">
            Create & Activate Plan
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentPlanBuilder;