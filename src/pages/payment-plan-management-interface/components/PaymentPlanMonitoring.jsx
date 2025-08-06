import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PaymentPlanMonitoring = ({ plans: livePlans, onBulkAction }) => {
  const [selectedPlans, setSelectedPlans] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('dueDate');

  // =========================================================================
  // == THIS IS THE UPDATED FUNCTION TO DISPLAY DETAILED ERRORS             ==
  // =========================================================================
  const handlePayNow = (plan) => {
    const customerName = plan.customerName || "this customer";
    const amount = plan.nextDueAmount || 1;

    if (!plan || !plan.id) {
        alert('Error: Plan details are missing.');
        return;
    }
    
    const confirmation = window.confirm(`Send an STK Push of KES ${amount} to ${customerName}?`);
    if (!confirmation) return;

    const apiUrl = `https://safaricom3527back.builtwithrocket.new/api/payment-plan/trigger-payment/${plan.id}`;

    fetch(apiUrl, { method: 'POST' })
    .then(res => {
        if (!res.ok) {
            // If the server response is not good, get the JSON body of the error
            return res.json().then(errorData => Promise.reject(errorData));
        }
        return res.json();
    })
    .then(data => {
      alert('STK Push sent! Please check the phone to complete the payment.');
    })
    .catch(err => {
      // THIS IS THE CRITICAL CHANGE: It displays the detailed error from the backend.
      console.error("STK Push fetch error:", err);
      const errorDetails = err.details ? JSON.stringify(err.details, null, 2) : 'No specific details provided.';
      alert(
        `An error occurred on the server:\n\n` +
        `Message: ${err.message}\n\n` +
        `Full Details From Safaricom:\n${errorDetails}`
      );
    });
  };
  // =========================================================================
  // == END OF UPDATED FUNCTION                                              ==
  // =========================================================================


  const mockPlans = [
    {
      id: "PLAN_002", customerId: "CUST002", customerName: "Grace Wanjiku", totalAmount: 28000, paidAmount: 28000, remainingAmount: 0, nextDueDate: null, nextDueAmount: 0, status: "completed", adherenceScore: 100, installmentsPaid: 4, totalInstallments: 4, riskLevel: "Low", lastPaymentDate: "2025-07-28", createdDate: "2025-04-15"
    },
    {
      id: "PLAN_003", customerId: "CUST003", customerName: "Peter Kiprotich", totalAmount: 67000, paidAmount: 8000, remainingAmount: 59000, nextDueDate: "2025-08-01", nextDueAmount: 5500, status: "overdue", adherenceScore: 45, installmentsPaid: 1, totalInstallments: 12, riskLevel: "High", lastPaymentDate: "2025-06-20", createdDate: "2025-05-10"
    }
  ];
  
  const allPlans = [...mockPlans, ...(livePlans || [])];
  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-success bg-success/10';
      case 'completed': return 'text-primary bg-primary/10';
      case 'overdue': return 'text-error bg-error/10';
      case 'at_risk': return 'text-warning bg-warning/10';
      case 'suspended': return 'text-muted-foreground bg-muted';
      default: return 'text-muted-foreground bg-muted';
    }
  };
  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low': return 'text-success';
      case 'Medium': return 'text-warning';
      case 'High': return 'text-error';
      default: return 'text-muted-foreground';
    }
  };
  const getAdherenceColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-error';
  };
  const getDaysOverdue = (dueDate) => {
    if (!dueDate) return 0;
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = today - due;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };
  const filteredPlans = allPlans?.filter(plan => {
    if (filterStatus === 'all') return true;
    return plan?.status === filterStatus;
  });
  const sortedPlans = [...(filteredPlans || [])]?.sort((a, b) => {
    switch (sortBy) {
      case 'dueDate':
        if (!a?.nextDueDate) return 1;
        if (!b?.nextDueDate) return -1;
        return new Date(a.nextDueDate) - new Date(b.nextDueDate);
      case 'adherence':
        return b?.adherenceScore - a?.adherenceScore;
      case 'amount':
        return b?.remainingAmount - a?.remainingAmount;
      case 'customer':
        return a?.customerName?.localeCompare(b?.customerName);
      default:
        return 0;
    }
  });
  const handleSelectPlan = (planId) => {
    setSelectedPlans(prev => 
      prev?.includes(planId) 
        ? prev?.filter(id => id !== planId)
        : [...prev, planId]
    );
  };
  const handleSelectAll = () => {
    if (selectedPlans?.length === sortedPlans?.length) {
      setSelectedPlans([]);
    } else {
      setSelectedPlans(sortedPlans?.map(plan => plan?.id));
    }
  };
  const handleBulkActionWrapper = (action) => {
    if (selectedPlans?.length === 0) return;
    const selectedPlanData = sortedPlans?.filter(plan => selectedPlans?.includes(plan?.id));
    if(onBulkAction) onBulkAction(action, selectedPlanData);
    setSelectedPlans([]);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h2 className="text-lg font-semibold text-foreground mb-6">Payment Plan Monitoring</h2>
      {/*...rest of your JSX...*/}
       <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-2">
                <input
                  type="checkbox"
                  checked={selectedPlans?.length === sortedPlans?.length && sortedPlans?.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-border"
                />
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Progress</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Next Due</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Adherence</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedPlans.map((plan) => (
              <tr key={plan.id} className="border-b border-border hover:bg-muted/30 transition-quick">
                <td className="py-3 px-2">
                  <input
                    type="checkbox"
                    checked={selectedPlans.includes(plan.id)}
                    onChange={() => handleSelectPlan(plan.id)}
                    className="rounded border-border"
                  />
                </td>
                <td className="py-3 px-4">
                  <div>
                    <p className="font-medium text-foreground">{plan.customerName}</p>
                    <p className="text-sm text-muted-foreground">{plan.id}</p>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {plan.installmentsPaid}/{plan.totalInstallments} payments
                      </span>
                      <span className="text-foreground">
                        {Math.round((plan.paidAmount / plan.totalAmount) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(plan.paidAmount / plan.totalAmount) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Paid: KES {plan.paidAmount.toLocaleString()}</span>
                      <span>Remaining: KES {plan.remainingAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  {plan.nextDueDate ? (
                    <div>
                      <p className="text-sm font-medium text-foreground">{plan.nextDueDate}</p>
                      <p className="text-sm text-muted-foreground">KES {plan.nextDueAmount.toLocaleString()}</p>
                      {plan.status === 'overdue' && (
                        <p className="text-xs text-error">
                          {getDaysOverdue(plan.nextDueDate)} days overdue
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Completed</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(plan.status)}`}>
                    {plan.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <div className="mt-1">
                    <span className={`text-xs ${getRiskColor(plan.riskLevel)}`}>
                      {plan.riskLevel} Risk
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    <span className={`text-sm font-medium ${getAdherenceColor(plan.adherenceScore)}`}>
                      {plan.adherenceScore}%
                    </span>
                    <div className="w-12 bg-muted rounded-full h-1">
                      <div 
                        className={`h-1 rounded-full transition-all duration-300 ${
                          plan.adherenceScore >= 80 ? 'bg-success' :
                          plan.adherenceScore >= 60 ? 'bg-warning' : 'bg-error'
                        }`}
                        style={{ width: `${plan.adherenceScore}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-1">
                    {plan.status !== 'completed' && (
                        <Button 
                          variant="default" 
                          size="sm" 
                          className="p-1 h-7"
                          title="Send STK Push"
                          onClick={() => handlePayNow(plan)}
                        >
                          <Icon name="CreditCard" size={14} />
                        </Button>
                      )}
                    <Button variant="ghost" size="sm" className="p-1 h-7" title="View Details"><Icon name="Eye" size={16} /></Button>
                    <Button variant="ghost" size="sm" className="p-1 h-7" title="Edit Plan"><Icon name="Edit" size={16} /></Button>
                    <Button variant="ghost" size="sm" className="p-1 h-7" title="Send Message"><Icon name="MessageSquare" size={16} /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentPlanMonitoring;