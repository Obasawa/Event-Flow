import React, { useState, useEffect } from 'https://esm.sh/react@18/?dev';
import * as ReactDOMClient from 'https://esm.sh/react-dom@18/client?dev';
import { 
  CreditCard, Smartphone, Settings, Shield, Clock, 
  CheckCircle, AlertCircle, RefreshCw, X, Play, Pause, RotateCcw
} from 'https://esm.sh/lucide-react';

export default function SaaSBillingSystem() {
  // --- MOCK APP STATE ---
  const [role, setRole] = useState('super_admin'); // Toggle between 'owner' and 'super_admin'
  const [activeTab, setActiveTab] = useState('billing'); // 'settings', 'billing', 'logs'
  
  // 1. Owner Payment Settings State
  const [paymentSettings, setPaymentSettings] = useState({
    mpesa: {
      enabled: true,
      consumerKey: 'mock_consumer_key_123',
      consumerSecret: 'mock_consumer_secret_456',
      passkey: 'mock_passkey_789',
      shortcode: '174379',
      environment: 'sandbox'
    },
    stripe: {
      enabled: true,
      publishableKey: 'pk_test_mock_123',
      secretKey: 'sk_test_mock_456',
      webhookSecret: 'whsec_mock_789'
    },
    global: {
      currency: 'USD',
      taxPercentage: 16,
      enableMonthly: true,
      enableAnnual: true
    }
  });

  // 2. Super Admin Billing State
  const [companySubscription, setCompanySubscription] = useState({
    plan: 'Basic',
    billingCycle: 'monthly',
    startDate: '2026-03-15',
    expiryDate: '2026-04-15',
    status: 'expired' // 'active', 'expired', 'suspended'
  });

  // 3. Payment Logs State
  const [paymentLogs, setPaymentLogs] = useState([
    { id: '1', company: 'Acme Corp', amount: 49.00, method: 'Stripe', plan: 'Pro', status: 'paid', date: '2026-04-10', type: 'recurring' },
    { id: '2', company: 'TechNova', amount: 19.00, method: 'M-PESA', plan: 'Basic', status: 'paid', date: '2026-04-18', type: 'new' }
  ]);

  // --- UI CONTROLS ---
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [checkoutMethod, setCheckoutMethod] = useState(''); // 'mpesa' or 'stripe'
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState(null); // 'success', 'error'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');

  const plans = [
    { name: 'Basic', price: { monthly: 19, annual: 190 }, features: ['Up to 5 Users', 'Basic Analytics', 'Standard Support'] },
    { name: 'Pro', price: { monthly: 49, annual: 490 }, features: ['Up to 20 Users', 'Advanced Analytics', 'Priority Support', 'Custom Branding'] },
    { name: 'Enterprise', price: { monthly: 199, annual: 1990 }, features: ['Unlimited Users', 'Dedicated Success Manager', '24/7 Phone Support', 'Custom Integrations'] }
  ];

  // --- HANDLERS ---
  const handleSettingChange = (category, field, value) => {
    setPaymentSettings(prev => ({
      ...prev,
      [category]: { ...prev[category], [field]: value }
    }));
  };

  const openCheckout = (planName) => {
    setCheckoutPlan(planName);
    setProcessStatus(null);
    setPhoneNumber('');
    setCardNumber('');
    setCheckoutMethod(paymentSettings.mpesa.enabled ? 'mpesa' : 'stripe');
    setIsCheckoutOpen(true);
  };

  const processPayment = () => {
    setIsProcessing(true);
    setProcessStatus(null);
    
    // Simulate API Call / STK Push / Stripe Processing
    setTimeout(() => {
      setIsProcessing(false);
      setProcessStatus('success');
      
      const selectedPlanDetails = plans.find(p => p.name === checkoutPlan);
      const amount = companySubscription.billingCycle === 'monthly' ? selectedPlanDetails.price.monthly : selectedPlanDetails.price.annual;
      
      // Update Company Subscription
      const today = new Date();
      const expiry = new Date();
      if (companySubscription.billingCycle === 'monthly') {
        expiry.setMonth(expiry.getMonth() + 1);
      } else {
        expiry.setFullYear(expiry.getFullYear() + 1);
      }

      setCompanySubscription(prev => ({
        ...prev,
        plan: checkoutPlan,
        startDate: today.toISOString().split('T')[0],
        expiryDate: expiry.toISOString().split('T')[0],
        status: 'active'
      }));

      // Log the payment
      const newLog = {
        id: Math.random().toString(36).substr(2, 9),
        company: 'Your Company',
        amount: amount,
        method: checkoutMethod === 'mpesa' ? 'M-PESA' : 'Stripe',
        plan: checkoutPlan,
        status: 'paid',
        date: today.toISOString().split('T')[0],
        type: 'upgrade'
      };
      setPaymentLogs([newLog, ...paymentLogs]);

      setTimeout(() => {
        setIsCheckoutOpen(false);
      }, 2000);
    }, 2500);
  };

  const manualAction = (id, action) => {
    // Mocking manual actions from Owner Dashboard
    if (action === 'refund') {
      setPaymentLogs(logs => logs.map(l => l.id === id ? { ...l, status: 'refunded' } : l));
    } else if (action === 'mark_paid') {
      setPaymentLogs(logs => logs.map(l => l.id === id ? { ...l, status: 'paid' } : l));
    }
  };

  // --- RENDER COMPONENTS ---

  const renderOwnerSettings = () => (
    <div className="space-y-6 slide-in">
      <h2 className="text-2xl font-bold text-white mb-6">Payment Gateway Settings</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* M-PESA CONFIG */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Smartphone className="text-green-400" size={24} />
              <h3 className="text-xl font-semibold text-white">M-PESA Gateway</h3>
            </div>
            <label className="flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only" checked={paymentSettings.mpesa.enabled} onChange={(e) => handleSettingChange('mpesa', 'enabled', e.target.checked)} />
              <div className={`w-11 h-6 rounded-full transition-colors ${paymentSettings.mpesa.enabled ? 'bg-green-500' : 'bg-slate-600'}`}>
                <div className={`w-5 h-5 bg-white rounded-full transition-transform transform mt-0.5 ml-0.5 ${paymentSettings.mpesa.enabled ? 'translate-x-5' : ''}`}></div>
              </div>
            </label>
          </div>
          <div className="space-y-4">
               <div>
                 <label className="block text-sm text-slate-300 mb-1">Environment</label>
                 <select 
                   value={paymentSettings.mpesa.environment}
                   onChange={(e) => handleSettingChange('mpesa', 'environment', e.target.value)}
                   className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2.5 text-white focus:border-primary outline-none"
                 >
                   <option value="sandbox">Sandbox (Testing)</option>
                   <option value="live">Live (Production)</option>
                 </select>
               </div>
               <div>
                  <label className="block text-sm text-slate-300 mb-1">Consumer Key</label>
                  <input type="password" value={paymentSettings.mpesa.consumerKey} onChange={e => handleSettingChange('mpesa', 'consumerKey', e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-primary" />
               </div>
               <div>
                  <label className="block text-sm text-slate-300 mb-1">Consumer Secret</label>
                  <input type="password" value={paymentSettings.mpesa.consumerSecret} onChange={e => handleSettingChange('mpesa', 'consumerSecret', e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-primary" />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm text-slate-300 mb-1">Passkey</label>
                    <input type="password" value={paymentSettings.mpesa.passkey} onChange={e => handleSettingChange('mpesa', 'passkey', e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-primary" />
                 </div>
                 <div>
                    <label className="block text-sm text-slate-300 mb-1">Shortcode</label>
                    <input type="text" value={paymentSettings.mpesa.shortcode} onChange={e => handleSettingChange('mpesa', 'shortcode', e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-primary" />
                 </div>
               </div>
          </div>
        </div>

        {/* STRIPE CONFIG */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <CreditCard className="text-indigo-400" size={24} />
              <h3 className="text-xl font-semibold text-white">Stripe Gateway</h3>
            </div>
            <label className="flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only" checked={paymentSettings.stripe.enabled} onChange={(e) => handleSettingChange('stripe', 'enabled', e.target.checked)} />
              <div className={`w-11 h-6 rounded-full transition-colors ${paymentSettings.stripe.enabled ? 'bg-indigo-500' : 'bg-slate-600'}`}>
                <div className={`w-5 h-5 bg-white rounded-full transition-transform transform mt-0.5 ml-0.5 ${paymentSettings.stripe.enabled ? 'translate-x-5' : ''}`}></div>
              </div>
            </label>
          </div>
          <div className="space-y-4">
               <div>
                  <label className="block text-sm text-slate-300 mb-1">Publishable Key</label>
                  <input type="text" value={paymentSettings.stripe.publishableKey} onChange={e => handleSettingChange('stripe', 'publishableKey', e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-primary" />
               </div>
               <div>
                  <label className="block text-sm text-slate-300 mb-1">Secret Key</label>
                  <input type="password" value={paymentSettings.stripe.secretKey} onChange={e => handleSettingChange('stripe', 'secretKey', e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-primary" />
               </div>
               <div>
                  <label className="block text-sm text-slate-300 mb-1">Webhook Secret</label>
                  <input type="password" value={paymentSettings.stripe.webhookSecret} onChange={e => handleSettingChange('stripe', 'webhookSecret', e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-primary" />
               </div>
          </div>
        </div>

        {/* GLOBAL BILLING SETTINGS */}
        <div className="glass-panel rounded-2xl p-6 lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <Settings className="text-primary" size={24} />
              <h3 className="text-xl font-semibold text-white">Global Billing Settings</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
               <div>
                 <label className="block text-sm text-slate-300 mb-1">Default Currency</label>
                 <select 
                   value={paymentSettings.global.currency}
                   onChange={(e) => handleSettingChange('global', 'currency', e.target.value)}
                   className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-primary"
                 >
                   <option value="KES">KES (Kenyan Shilling)</option>
                   <option value="USD">USD (US Dollar)</option>
                   <option value="EUR">EUR (Euro)</option>
                 </select>
               </div>
               <div>
                  <label className="block text-sm text-slate-300 mb-1">Tax Percentage (%)</label>
                  <input type="number" min="0" max="100" value={paymentSettings.global.taxPercentage} onChange={e => handleSettingChange('global', 'taxPercentage', parseFloat(e.target.value))} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-primary" />
               </div>
               <div className="flex items-center justify-between md:flex-col md:items-start md:justify-center p-2">
                  <label className="text-sm text-slate-300 mb-2">Enable Monthly Plans</label>
                  <label className="flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only" checked={paymentSettings.global.enableMonthly} onChange={(e) => handleSettingChange('global', 'enableMonthly', e.target.checked)} />
                    <div className={`w-11 h-6 rounded-full transition-colors ${paymentSettings.global.enableMonthly ? 'bg-primary' : 'bg-slate-600'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform transform mt-0.5 ml-0.5 ${paymentSettings.global.enableMonthly ? 'translate-x-5' : ''}`}></div>
                    </div>
                  </label>
               </div>
               <div className="flex items-center justify-between md:flex-col md:items-start md:justify-center p-2">
                  <label className="text-sm text-slate-300 mb-2">Enable Annual Plans</label>
                  <label className="flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only" checked={paymentSettings.global.enableAnnual} onChange={(e) => handleSettingChange('global', 'enableAnnual', e.target.checked)} />
                    <div className={`w-11 h-6 rounded-full transition-colors ${paymentSettings.global.enableAnnual ? 'bg-primary' : 'bg-slate-600'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform transform mt-0.5 ml-0.5 ${paymentSettings.global.enableAnnual ? 'translate-x-5' : ''}`}></div>
                    </div>
                  </label>
               </div>
            </div>
            <div className="mt-6 flex justify-end">
                <button className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                  Save All Configurations
                </button>
            </div>
        </div>
      </div>
    </div>
  );

  const renderSuperAdminBilling = () => (
    <div className="space-y-8 slide-in">
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between relative overflow-hidden bg-gradient-to-r from-slate-900 to-slate-800">
         <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl"></div>
         <div>
            <h2 className="text-2xl font-bold text-white mb-2">Current Subscription</h2>
            <div className="flex items-center gap-4 mt-4">
              <div className="bg-primary/20 text-primary border border-primary/30 px-4 py-1.5 rounded-full font-semibold">
                {companySubscription.plan} Plan
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                 <Clock size={16} className={companySubscription.status === 'expired' ? 'text-red-400' : 'text-green-400'} />
                 <span className={companySubscription.status === 'expired' ? 'text-red-400' : ''}>
                    {companySubscription.status === 'expired' ? 'Expired on ' : 'Valid until '} 
                    {companySubscription.expiryDate}
                 </span>
              </div>
            </div>
         </div>
         <div className="mt-6 md:mt-0 z-10 flex flex-col items-center">
            <div className="bg-slate-800/80 p-1 rounded-xl flex gap-1 border border-slate-700">
               <button 
                 onClick={() => setCompanySubscription(p => ({...p, billingCycle: 'monthly'}))}
                 className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${companySubscription.billingCycle === 'monthly' ? 'bg-primary text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
               >
                 Monthly
               </button>
               <button 
                 onClick={() => setCompanySubscription(p => ({...p, billingCycle: 'annual'}))}
                 className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${companySubscription.billingCycle === 'annual' ? 'bg-primary text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
               >
                 Annually (-20%)
               </button>
            </div>
         </div>
      </div>

      {companySubscription.status === 'expired' && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-center gap-3">
           <AlertCircle size={24} />
           <p>Your subscription has expired. Premium features are locked. Please upgrade or renew your plan to restore access.</p>
        </div>
      )}

      <div>
        <h3 className="text-xl font-bold text-white mb-6">Available Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {plans.map((plan) => {
             const price = companySubscription.billingCycle === 'monthly' ? plan.price.monthly : plan.price.annual;
             const isCurrent = companySubscription.plan === plan.name;
             
             return (
               <div key={plan.name} className={`glass-panel p-6 rounded-2xl flex flex-col relative transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/20 ${isCurrent ? 'border-primary ring-1 ring-primary' : 'border-slate-800'}`}>
                 {isCurrent && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white px-3 py-1 text-xs font-bold rounded-full">CURRENT PLAN</div>}
                 <h4 className="text-xl font-bold text-white">{plan.name}</h4>
                 <div className="my-4">
                    <span className="text-3xl font-bold text-white">
                      {paymentSettings.global.currency === 'USD' ? '$' : paymentSettings.global.currency === 'KES' ? 'Ksh ' : '€'}{price}
                    </span>
                    <span className="text-slate-400 text-sm">/{companySubscription.billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                 </div>
                 <ul className="space-y-3 mb-8 flex-grow">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                        <CheckCircle size={16} className="text-green-400 shrink-0" />
                        {feature}
                      </li>
                    ))}
                 </ul>
                 <button 
                   onClick={() => openCheckout(plan.name)}
                   disabled={isCurrent && companySubscription.status === 'active'}
                   className={`w-full py-3 rounded-xl font-bold transition-all ${
                     isCurrent && companySubscription.status === 'active' 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 hover:shadow-lg hover:shadow-primary/30'
                   }`}
                 >
                   {isCurrent && companySubscription.status === 'active' ? 'Current Plan' : isCurrent && companySubscription.status === 'expired' ? 'Renew Plan' : 'Upgrade'}
                 </button>
               </div>
             )
           })}
        </div>
      </div>
    </div>
  );

  const renderPaymentLogs = () => (
    <div className="space-y-6 slide-in">
       <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Payment Logs & Controls</h2>
          <button className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors bg-slate-800/50 px-4 py-2 rounded-lg border border-slate-700">
             <RefreshCw size={16} /> Refresh
          </button>
       </div>
       
       <div className="glass-panel rounded-2xl overflow-hidden border border-slate-700">
          <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
                <thead>
                   <tr className="bg-slate-900 text-slate-400 text-sm border-b border-slate-800">
                      <th className="p-4 font-semibold">Company</th>
                      <th className="p-4 font-semibold">Date</th>
                      <th className="p-4 font-semibold">Plan</th>
                      <th className="p-4 font-semibold">Amount</th>
                      <th className="p-4 font-semibold">Method</th>
                      <th className="p-4 font-semibold">Status</th>
                      <th className="p-4 text-right font-semibold">Actions</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                   {paymentLogs.map(log => (
                     <tr key={log.id} className="text-slate-200 hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-medium">{log.company}</td>
                        <td className="p-4 text-slate-400">{log.date}</td>
                        <td className="p-4">
                           <span className="bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-md text-xs font-semibold">{log.plan}</span>
                        </td>
                        <td className="p-4">
                          {paymentSettings.global.currency} {log.amount.toFixed(2)}
                        </td>
                        <td className="p-4 flex items-center gap-2">
                           {log.method === 'M-PESA' ? <Smartphone size={16} className="text-green-400"/> : <CreditCard size={16} className="text-indigo-400"/>}
                           {log.method}
                        </td>
                        <td className="p-4">
                           <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                             log.status === 'paid' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                             log.status === 'refunded' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                             'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                           }`}>
                             {log.status.toUpperCase()}
                           </span>
                        </td>
                        <td className="p-4 text-right flex justify-end gap-2">
                           {log.status === 'paid' && (
                             <button onClick={() => manualAction(log.id, 'refund')} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors" title="Refund Payment">
                                <RotateCcw size={16} />
                             </button>
                           )}
                           {log.status === 'pending' && (
                             <button onClick={() => manualAction(log.id, 'mark_paid')} className="p-1.5 text-slate-400 hover:text-green-400 hover:bg-green-500/10 rounded-md transition-colors" title="Mark as Paid">
                                <CheckCircle size={16} />
                             </button>
                           )}
                           <button className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-md transition-colors" title="Suspend Workspace">
                              <Pause size={16} />
                           </button>
                        </td>
                     </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-4 md:p-8 relative">
      {/* Background Styling mimicking EventFlow theme */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
         <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px]"></div>
         <div className="absolute bottom-[0%] right-[0%] w-[40%] h-[60%] bg-secondary/10 rounded-full blur-[150px]"></div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Header / Navigation */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
           <div>
              <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
                Billing & Subscriptions
              </h1>
              <p className="text-slate-400 mt-1">Manage platform revenue and workspace upgrades.</p>
           </div>
           
           <div className="flex items-center gap-4">
              {/* Role Toggle for prototyping */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-1 flex">
                 <button 
                   onClick={() => setRole('owner')}
                   className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${role === 'owner' ? 'bg-primary text-white' : 'text-slate-400'}`}
                 >
                   Platform Owner
                 </button>
                 <button 
                   onClick={() => setRole('super_admin')}
                   className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${role === 'super_admin' ? 'bg-primary text-white' : 'text-slate-400'}`}
                 >
                   Super Admin
                 </button>
              </div>
           </div>
        </header>

        {/* Navigation Tabs based on Role */}
        <div className="flex border-b border-slate-800 mb-8 overflow-x-auto hide-scrollbar">
           {role === 'owner' && (
             <>
               <button 
                 onClick={() => setActiveTab('settings')}
                 className={`px-6 py-4 font-semibold text-sm transition-colors border-b-2 whitespace-nowrap ${activeTab === 'settings' ? 'border-primary text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
               >
                 Gateway Settings
               </button>
               <button 
                 onClick={() => setActiveTab('logs')}
                 className={`px-6 py-4 font-semibold text-sm transition-colors border-b-2 whitespace-nowrap ${activeTab === 'logs' ? 'border-primary text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
               >
                 Payment Logs
               </button>
             </>
           )}
           {role === 'super_admin' && (
              <button 
                 onClick={() => setActiveTab('billing')}
                 className={`px-6 py-4 font-semibold text-sm transition-colors border-b-2 whitespace-nowrap ${activeTab === 'billing' ? 'border-primary text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
               >
                 Workspace Billing
              </button>
           )}
        </div>

        {/* Main Content Area */}
        <main>
           {role === 'owner' && activeTab === 'settings' && renderOwnerSettings()}
           {role === 'owner' && activeTab === 'logs' && renderPaymentLogs()}
           {role === 'super_admin' && activeTab === 'billing' && renderSuperAdminBilling()}
           {role === 'owner' && activeTab === 'billing' && <div className="text-slate-400 italic">Switch to Super Admin to view the checkout flow.</div>}
           {role === 'super_admin' && ['settings', 'logs'].includes(activeTab) && <div className="text-slate-400 italic">Unauthorized access. View restricted to Platform Owner. Switch to Platform Owner.</div>}
        </main>
      </div>

      {/* CHECKOUT MODAL */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
           <div className="glass-panel w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative slide-in">
              <button onClick={() => setIsCheckoutOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors" disabled={isProcessing}>
                 <X size={24} />
              </button>
              
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 border-b border-slate-800">
                 <h3 className="text-xl font-bold text-white mb-1">Upgrade to {checkoutPlan}</h3>
                 <p className="text-sm text-slate-400">
                   Securely checkout to upgrade your workspace.
                 </p>
              </div>

              <div className="p-6 bg-slate-900">
                 {!processStatus && !isProcessing && (
                   <>
                      <div className="flex gap-4 mb-6">
                         {paymentSettings.mpesa.enabled && (
                            <button 
                              onClick={() => setCheckoutMethod('mpesa')}
                              className={`flex-1 py-3 px-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-colors ${checkoutMethod === 'mpesa' ? 'border-green-500 bg-green-500/10 text-white' : 'border-slate-800 bg-slate-800/50 text-slate-400'}`}
                            >
                               <Smartphone size={24} className={checkoutMethod === 'mpesa' ? 'text-green-500' : ''} />
                               <span className="font-semibold text-sm">M-PESA</span>
                            </button>
                         )}
                         {paymentSettings.stripe.enabled && (
                            <button 
                              onClick={() => setCheckoutMethod('stripe')}
                              className={`flex-1 py-3 px-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-colors ${checkoutMethod === 'stripe' ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-slate-800 bg-slate-800/50 text-slate-400'}`}
                            >
                               <CreditCard size={24} className={checkoutMethod === 'stripe' ? 'text-indigo-500' : ''} />
                               <span className="font-semibold text-sm">Card</span>
                            </button>
                         )}
                      </div>

                      {checkoutMethod === 'mpesa' ? (
                        <div className="space-y-4 animate-fadeIn">
                           <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">M-PESA Phone Number</label>
                              <div className="relative">
                                 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">+254</span>
                                 <input 
                                   type="tel" 
                                   placeholder="712345678"
                                   className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-14 pr-4 text-white outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                                   value={phoneNumber}
                                   onChange={(e) => setPhoneNumber(e.target.value)}
                                 />
                              </div>
                              <p className="text-xs text-slate-500 mt-2">Enter number to receive STK push prompt.</p>
                           </div>
                           <button 
                             onClick={processPayment}
                             disabled={!phoneNumber || phoneNumber.length < 9}
                             className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              Pay with M-PESA
                           </button>
                        </div>
                      ) : (
                        <div className="space-y-4 animate-fadeIn">
                           <div>
                              <label className="block text-sm font-medium text-slate-300 mb-2">Card Details</label>
                              <div className="relative">
                                 <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                 <input 
                                   type="text" 
                                   placeholder="0000 0000 0000 0000"
                                   className="w-full bg-slate-950 border border-slate-800 border-b-0 rounded-t-xl py-3 pl-10 pr-4 text-white outline-none focus:border-indigo-500 focus:relative"
                                   value={cardNumber}
                                   onChange={(e) => setCardNumber(e.target.value)}
                                 />
                              </div>
                              <div className="flex">
                                 <input type="text" placeholder="MM/YY" className="w-1/2 bg-slate-950 border border-slate-800 rounded-bl-xl py-3 px-4 text-white outline-none focus:border-indigo-500 focus:relative" />
                                 <input type="text" placeholder="CVC" className="w-1/2 bg-slate-950 border border-slate-800 border-l-0 rounded-br-xl py-3 px-4 text-white outline-none focus:border-indigo-500 focus:relative" />
                              </div>
                           </div>
                           <button 
                             onClick={processPayment}
                             disabled={!cardNumber || cardNumber.length < 16}
                             className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                           >
                              <Shield size={18} /> Pay Securely
                           </button>
                        </div>
                      )}
                   </>
                 )}

                 {isProcessing && (
                    <div className="py-12 flex flex-col items-center justify-center animate-fadeIn text-center">
                       <RefreshCw className="animate-spin text-primary mb-4" size={48} />
                       <h4 className="text-xl font-bold text-white mb-2">Processing Payment...</h4>
                       <p className="text-slate-400">
                         {checkoutMethod === 'mpesa' ? 'Awaiting M-PESA STK Push confirmation on your phone.' : 'Securely processing your card.'}
                       </p>
                    </div>
                 )}

                 {processStatus === 'success' && (
                    <div className="py-12 flex flex-col items-center justify-center animate-fadeIn text-center">
                       <CheckCircle className="text-green-500 mb-4" size={64} />
                       <h4 className="text-2xl font-bold text-white mb-2">Payment Successful!</h4>
                       <p className="text-slate-400">Your workspace has been upgraded to {checkoutPlan}.</p>
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Basic Inline Animation Styles (if not in CSS) */}
      <style dangerouslySetInnerHTML={{__html: `
        .slide-in { animation: slideIn 0.4s ease-out forwards; }
        .animate-fadeIn { animation: fadeIn 0.3s ease-in forwards; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}} />
    </div>
  );
}

// Ensure the code doesn't try to mount before the DOM is fully interactive
setTimeout(() => {
  const container = document.getElementById('saas-container');
  if (container) {
    const root = ReactDOMClient.createRoot(container);
    root.render(<SaaSBillingSystem />);
  }
}, 500);
