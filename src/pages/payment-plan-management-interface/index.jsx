import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header'; // Assuming these components exist and paths are correct
import CustomerFinancialSummary from './components/CustomerFinancialSummary';
import PaymentPlanBuilder from './components/PaymentPlanBuilder';
import PaymentPlanMonitoring from './components/PaymentPlanMonitoring';
import { Loader, AlertCircle, PartyPopper } from 'lucide-react'; // Assuming you use lucide-react

const PaymentPlanManagementInterface = () => {
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerData, setCustomerData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activePlans, setActivePlans] = useState([]);
  const [justCreatedPlan, setJustCreatedPlan] = useState(null);

  const customers = [
    { id: 'CUST004', name: 'Grace Akinyi Ouma (Low Risk)' },
    { id: 'CUST002', name: 'Mary Wanjiku Njeri (Medium Risk)' },
    { id: 'CUST001', name: 'John Kamau Mwangi (High Risk)' },
    { id: 'CUST003', name: 'Peter Ochieng Otieno (Critical Risk)' },
  ];
  
  // This mockCustomers array is needed for the handlePlanCreate function
  const mockCustomers = [
    { id: 'CUST001', phone: '+254712345678' },
    { id: 'CUST002', phone: '+254723456789' },
    { id: 'CUST003', phone: '+254734567890' },
    { id: 'CUST004', phone: '+254745678901' },
  ];
  
  useEffect(() => {
    if (!selectedCustomerId) {
      setCustomerData(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    setJustCreatedPlan(null);

    fetch(`/api/payment-plan/recommendation/${selectedCustomerId}`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setCustomerData(data);
        setIsLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setIsLoading(false);
      });
  }, [selectedCustomerId]);

  const handlePlanCreate = (simplePlan) => {
    // =================================================================
    // == THIS IS THE FIX: A "GUARD CLAUSE" TO PREVENT THE CRASH ==
    // =================================================================
    // If customerData is not available for any reason, stop the function here.
    if (!customerData) {
        console.error("handlePlanCreate was called, but customerData is missing. Aborting plan creation.");
        alert("An error occurred. Please re-select the customer and try again.");
        return; 
    }

    const totalDebt = customerData.summary.outstandingDebt;
    const installmentAmount = parseFloat(simplePlan.amount_per_installment);
    
    const newRichPlan = {
      id: `PLAN_${Date.now()}`,
      customerId: customerData.summary.id,
      customerName: customerData.summary.name,
      totalAmount: totalDebt,
      paidAmount: 0,
      remainingAmount: totalDebt,
      nextDueDate: simplePlan.start_date,
      nextDueAmount: installmentAmount,
      status: 'active',
      adherenceScore: 100,
      installmentsPaid: 0,
      totalInstallments: Math.ceil(totalDebt / installmentAmount),
      riskLevel: customerData.recommendation.predicted_default_risk,
      lastPaymentDate: null,
      createdDate: new Date().toISOString().split('T')[0],
      phone: mockCustomers.find(c => c.id === customerData.summary.id)?.phone || null,
      amount_per_installment: installmentAmount,
      repayment_frequency: simplePlan.repayment_frequency,
    };

    setActivePlans(prev => [...prev, newRichPlan]);
    setJustCreatedPlan(newRichPlan);
    setCustomerData(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          <h1 className="text-2xl font-bold text-foreground">Payment Plan Management Interface</h1>
          
          <div className="space-y-6">
            <div>
              <label htmlFor="customerSelect" className="block text-sm font-medium text-foreground">Step 1: Select a Customer to Begin</label>
              <select
                id="customerSelect"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-border bg-background text-foreground rounded-md shadow-sm"
              >
                <option value="">-- Choose a customer --</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>{customer.name}</option>
                ))}
              </select>
            </div>

            {isLoading && (
              <div className="flex items-center justify-center p-10 bg-card rounded-lg border-border border">
                <Loader className="animate-spin mr-2" /> Loading AI Recommendation...
              </div>
            )}

            {error && (
              <div className="flex items-center p-4 bg-error/20 text-error-foreground rounded-lg border-error/40 border">
                <AlertCircle className="mr-2" /> Error: {error}
              </div>
            )}
            
            {justCreatedPlan && (
              <div className="flex items-center p-4 bg-success/20 text-success-foreground rounded-lg border-success/40 border">
                <PartyPopper className="mr-2" /> 
                Plan {justCreatedPlan.id} created successfully! It's now being monitored below.
              </div>
            )}

            {customerData && !isLoading && !error && (
              <>
                <CustomerFinancialSummary summary={customerData.summary} recommendation={customerData.recommendation} />
                <PaymentPlanBuilder
                  recommendedPlan={customerData.recommendation.recommended_plan}
                  customerSummary={customerData.summary}
                  onPlanCreate={handlePlanCreate}
                />
              </>
            )}
            
            <PaymentPlanMonitoring plans={activePlans} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default PaymentPlanManagementInterface;