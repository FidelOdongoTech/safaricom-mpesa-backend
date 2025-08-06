import React from 'react';
import { TrendingUp, TrendingDown, User, ShieldCheck, ShieldAlert } from 'lucide-react'; // Assuming you use lucide-react

const CustomerFinancialSummary = ({ summary, recommendation }) => {
  if (!summary || !recommendation) return null;

  const getRiskClass = (risk) => {
    if (risk === 'low') return 'bg-success/20 text-success-foreground border-success/40';
    if (risk === 'medium') return 'bg-warning/20 text-warning-foreground border-warning/40';
    return 'bg-error/20 text-error-foreground border-error/40';
  };
  
  const RiskIcon = recommendation.predicted_default_risk === 'low' ? ShieldCheck : ShieldAlert;

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Customer Snapshot & AI Analysis</h2>
          <p className="text-muted-foreground flex items-center gap-2 mt-1"><User size={14}/>{summary.name} ({summary.id})</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1 text-xs font-medium rounded-full ${getRiskClass(recommendation.predicted_default_risk)}`}>
            <RiskIcon size={14} />
            <span>{recommendation.predicted_default_risk.toUpperCase()} RISK</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Key Metrics */}
        <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-x-6 gap-y-4">
          <div className="p-4 bg-background rounded-md border border-border">
            <p className="text-sm text-muted-foreground">Outstanding Debt</p>
            <p className="font-bold text-foreground text-2xl">KES {summary.outstandingDebt.toLocaleString()}</p>
          </div>
          <div className="p-4 bg-background rounded-md border border-border">
            <p className="text-sm text-muted-foreground">Risk Score</p>
            <div className="flex items-center gap-2">
              <p className="font-bold text-foreground text-2xl">{summary.creditScore}</p>
              {/* Assuming a lower risk score is better */}
              {summary.creditScore < 50 ? 
                <TrendingUp size={20} className="text-success" /> : 
                <TrendingDown size={20} className="text-error" />
              }
            </div>
          </div>
        </div>

        {/* AI Notes */}
        <div className="col-span-1 bg-background p-4 rounded-md border border-dashed border-border">
          <h3 className="text-base font-medium text-foreground mb-2">AI System Notes</h3>
          <p className="text-sm text-foreground italic">"{recommendation.notes}"</p>
        </div>
      </div>
    </div>
  );
};

export default CustomerFinancialSummary;