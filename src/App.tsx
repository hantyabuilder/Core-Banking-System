import { useState, useEffect, useRef, FormEvent } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid
} from 'recharts';
import {
  Building2,
  Play,
  Users,
  Terminal,
  Settings,
  Code2,
  Cpu,
  Coins,
  Plus,
  ArrowRight,
  Search,
  Sparkles,
  Clock,
  ArrowLeftRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  Layers,
  Lock,
  Unlock,
  Calendar,
  DollarSign,
  Database,
  BookOpen,
  ChevronRight,
  RefreshCw,
  Info,
  Globe,
  ShieldCheck,
  FileText,
  Briefcase,
  Landmark,
  Check,
  FileCheck,
  Send,
  Inbox,
  ArrowUpRight,
  ArrowDownLeft,
  Copy,
  ExternalLink,
  Shield,
  LayoutGrid,
  CreditCard,
  ShieldAlert,
  Calculator,
  Percent,
  Activity,
  UserPlus,
  Bell,
  CheckCheck
} from 'lucide-react';
import {
  CoreBankingEngine,
  NOSTRO_JPMORGAN_USD,
  NOSTRO_CITIBANK_USD,
  NOSTRO_HSBC_EUR,
  NOSTRO_DBS_SGD
} from './simulator';
import { Account, Posting, PostingLeg, SmartContract, SimulationLog, Product, AccountStatus, SwiftMessage } from './types';
import {
  INTERNAL_REVENUE_ACC,
  INTERNAL_EXPENSE_ACC,
  INTERNAL_CASH_ACC
} from './predefinedContracts';

export default function App() {
  // Initialize Core Banking Simulator Engine
  const [engine, setEngine] = useState<CoreBankingEngine>(() => new CoreBankingEngine());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'cif' | 'accounts' | 'swift' | 'ledger' | 'loans' | 'treasury' | 'compliance' | 'teller' | 'rates' | 'realtime_stream' | 'trade_finance' | 'api_monitoring' | 'products' | 'operations' | 'ai_compiler'>('dashboard');
  
  // App state mirroring simulator
  const [clock, setClock] = useState<string>('2026-08-01');
  const [accounts, setAccounts] = useState<{ [id: string]: Account }>({});
  const [postings, setPostings] = useState<Posting[]>([]);
  const [logs, setLogs] = useState<SimulationLog[]>([]);
  const [contracts, setContracts] = useState<{ [id: string]: SmartContract }>({});
  const [swiftMessages, setSwiftMessages] = useState<SwiftMessage[]>([]);
  
  // Navigation / Interactive state
  const [selectedProduct, setSelectedProduct] = useState<string>('savings_account');
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [searchAccountQuery, setSearchAccountQuery] = useState<string>('');
  
  // Time jump loading indicator
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulatedDaysText, setSimulatedDaysText] = useState<string>('');

  // Forms / Operations States
  const [showCreateAccountModal, setShowCreateAccountModal] = useState<boolean>(false);
  const [newAccName, setNewAccName] = useState<string>('');
  const [newAccProductId, setNewAccProductId] = useState<string>('savings_account');
  const [newAccId, setNewAccId] = useState<string>('');
  const [newAccParams, setNewAccParams] = useState<{ [key: string]: string }>({});

  //  // Simple Posting Operations
  const [opType, setOpType] = useState<'deposit' | 'withdraw' | 'transfer' | 'custom'>('deposit');
  const [simpleAmount, setSimpleAmount] = useState<string>('1000000');
  const [simpleSourceAcc, setSimpleSourceAcc] = useState<string>('ACC-SAVINGS-001');
  const [simpleTargetAcc, setSimpleTargetAcc] = useState<string>('ACC-SAVINGS-001');
  const [simpleDescription, setSimpleDescription] = useState<string>('ATM Cash Deposit');

  // Custom Double-Entry Leg Builder
  const [customLegs, setCustomLegs] = useState<PostingLeg[]>([
    { accountId: 'ACC-SAVINGS-001', address: 'DEFAULT', asset: 'IDR', amount: -1000000 },
    { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: 1000000 }
  ]);
  const [customDescription, setCustomDescription] = useState<string>('Manual Adjustment Posting');

  // AI Smart Contract Compiler Co-Pilot state
  const [aiPrompt, setAiPrompt] = useState<string>(
    'Build a Sharia Mudharabah savings product with 30% bank profit share and 70% customer share calculated daily and paid monthly, plus a voluntary 5000 IDR infaq deduction per month.'
  );
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [generatedContract, setGeneratedContract] = useState<any | null>(null);

  // Trade Finance Operations state
  const [tradeFormType, setTradeFormType] = useState<'issue' | 'draw' | 'release'>('issue');
  const [tradeAccount, setTradeAccount] = useState<string>('ACC-TRADE-004');
  const [tradeInstrumentType, setTradeInstrumentType] = useState<string>('Irrevocable Commercial LC (Sight)');
  const [tradeBeneficiary, setTradeBeneficiary] = useState<string>('Shanghai Marine Trade Ltd');
  const [tradeLcAmount, setTradeLcAmount] = useState<string>('200000000');
  const [tradeMarginPct, setTradeMarginPct] = useState<string>('20');
  const [tradeFeePct, setTradeFeePct] = useState<string>('1.5');
  const [tradeTenureDays, setTradeTenureDays] = useState<string>('90');
  const [tradeDrawAmount, setTradeDrawAmount] = useState<string>('100000000');
  const [tradeRefNumber, setTradeRefNumber] = useState<string>('LC-2026-INT-8839');

  // SWIFT Gateway state
  const [swiftDirection, setSwiftDirection] = useState<'OUTWARD' | 'INWARD'>('OUTWARD');
  const [selectedSwiftMsg, setSelectedSwiftMsg] = useState<SwiftMessage | null>(null);
  const [swiftSearchQuery, setSwiftSearchQuery] = useState<string>('');
  const [copiedSwiftId, setCopiedSwiftId] = useState<string | null>(null);

  // SWIFT Outward Transfer Form State
  const [outwardSenderAccount, setOutwardSenderAccount] = useState<string>('ACC-MULTI-005');
  const [outwardBeneficiaryName, setOutwardBeneficiaryName] = useState<string>('Acme Industrial Machinery LLC');
  const [outwardBeneficiaryAccount, setOutwardBeneficiaryAccount] = useState<string>('US89371029381029');
  const [outwardBeneficiaryBic, setOutwardBeneficiaryBic] = useState<string>('CHASUS33XXX');
  const [outwardCurrency, setOutwardCurrency] = useState<string>('USD');
  const [outwardAmount, setOutwardAmount] = useState<string>('25000');
  const [outwardFxRate, setOutwardFxRate] = useState<string>('15500');
  const [outwardNostro, setOutwardNostro] = useState<string>(NOSTRO_JPMORGAN_USD);
  const [outwardChargeBearer, setOutwardChargeBearer] = useState<'SHA' | 'OUR' | 'BEN'>('SHA');
  const [outwardCableFee, setOutwardCableFee] = useState<string>('150000');
  const [outwardRemittanceInfo, setOutwardRemittanceInfo] = useState<string>('Invoice #INV-2026-8819 High Speed Turbines Settlement');

  // SWIFT Inward Remittance Form State
  const [inwardSenderBic, setInwardSenderBic] = useState<string>('MIDLGB22XXX');
  const [inwardSenderName, setInwardSenderName] = useState<string>('Siemens Energy AG Europe');
  const [inwardBeneficiaryAccount, setInwardBeneficiaryAccount] = useState<string>('ACC-MULTI-005');
  const [inwardCurrency, setInwardCurrency] = useState<string>('EUR');
  const [inwardAmount, setInwardAmount] = useState<string>('10000');
  const [inwardFxRate, setInwardFxRate] = useState<string>('16800');
  const [inwardNostro, setInwardNostro] = useState<string>(NOSTRO_HSBC_EUR);
  const [inwardRemittanceInfo, setInwardRemittanceInfo] = useState<string>('Payment Export Order #EUR-9910');

  // Branch Teller Desk State
  const [tellerDepositAccount, setTellerDepositAccount] = useState<string>('ACC-SAVINGS-001');
  const [tellerDepositAmount, setTellerDepositAmount] = useState<string>('5000000');
  const [tellerWithdrawAccount, setTellerWithdrawAccount] = useState<string>('ACC-SAVINGS-001');
  const [tellerWithdrawAmount, setTellerWithdrawAmount] = useState<string>('1000000');

  // Global Currency Configuration State
  const [primaryCurrency, setPrimaryCurrency] = useState<string>('IDR');
  const [showCurrencySettingsModal, setShowCurrencySettingsModal] = useState<boolean>(false);
  const [exchangeRates, setExchangeRates] = useState<{ [code: string]: number }>({
    IDR: 1,
    USD: 15500,
    EUR: 16800,
    GBP: 19900,
    SGD: 11800,
    JPY: 105
  });
  const [currencySymbols, setCurrencySymbols] = useState<{ [code: string]: string }>({
    IDR: 'Rp',
    USD: '$',
    EUR: '€',
    GBP: '£',
    SGD: 'S$',
    JPY: '¥'
  });

  const formatMoney = (amountInIdr: number, overrideCurrency?: string) => {
    const curr = overrideCurrency || primaryCurrency;
    const symbol = currencySymbols[curr] || curr;
    const rate = exchangeRates[curr] || 1;
    const converted = curr === 'IDR' ? amountInIdr : amountInIdr / rate;
    const decimals = curr === 'IDR' || curr === 'JPY' ? 0 : 2;

    return `${symbol} ${converted.toLocaleString('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  };

  // Loan Origination Form State
  const [loanCustomerAccount, setLoanCustomerAccount] = useState<string>('ACC-SAVINGS-001');
  const [loanPrincipal, setLoanPrincipal] = useState<string>('50000000');
  const [loanRatePct, setLoanRatePct] = useState<string>('12.0');
  const [loanTenureMonths, setLoanTenureMonths] = useState<string>('24');

  // FX / Treasury Form State
  const [fxPair, setFxPair] = useState<string>('USD/IDR');
  const [fxAction, setFxAction] = useState<'BUY' | 'SELL'>('BUY');
  const [fxAmount, setFxAmount] = useState<string>('5000');
  const [fxTargetAccount, setFxTargetAccount] = useState<string>('ACC-MULTI-005');

  // AML & Compliance State
  const [complianceAlerts, setComplianceAlerts] = useState<Array<{
    id: string;
    time: string;
    acc: string;
    type: string;
    amt: string;
    risk: string;
    flag: string;
    status: 'PENDING' | 'CLEARED' | 'FROZEN' | 'REPORTED';
  }>>([
    { id: 'SAR-2026-001', time: '10 mins ago', acc: 'ACC-MULTI-005', type: 'Rapid Cross-Border MT103', amt: 'USD 250,000', risk: 'HIGH RISK', flag: 'OFAC Match Threshold Exceeded', status: 'PENDING' },
    { id: 'SAR-2026-002', time: '1 hour ago', acc: 'ACC-SAVINGS-001', type: 'Structuring / Smurfing Cash Deposit', amt: 'Rp 99,500,000', risk: 'MEDIUM RISK', flag: 'Just Below Reporting Limit', status: 'PENDING' },
    { id: 'SAR-2026-003', time: '3 hours ago', acc: 'ACC-CARD-003', type: 'High Velocity E-Commerce Spend', amt: 'Rp 45,000,000', risk: 'MEDIUM RISK', flag: 'Unusual Geographical IP Location', status: 'PENDING' },
  ]);

  // Interest Rates Policy State
  const [policyBiRate, setPolicyBiRate] = useState<string>('6.00');
  const [policySavingsRate, setPolicySavingsRate] = useState<string>('6.00');
  const [policyLoanRate, setPolicyLoanRate] = useState<string>('12.00');
  const [simulatedSavingsBalance, setSimulatedSavingsBalance] = useState<number>(75000000);

  // New CIF Customer Modal/Form State
  const [newCifName, setNewCifName] = useState<string>('');
  const [newCifInitialDeposit, setNewCifInitialDeposit] = useState<string>('5000000');
  const [showAddCifModal, setShowAddCifModal] = useState<boolean>(false);

  // Header Notification System State
  const [showNotificationDropdown, setShowNotificationDropdown] = useState<boolean>(false);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);

  // Dynamic low-balance, inward SWIFT, and compliance alert items
  const lowBalAlerts = (Object.values(accounts) as Account[])
    .filter((a) => !a.isInternal && (a.balances['DEFAULT'] || 0) < 10000000)
    .map((a) => {
      const bal = a.balances['DEFAULT'] || 0;
      return {
        id: `LOW_BAL_${a.id}`,
        type: 'LOW_BALANCE',
        title: `Peringatan Saldo Rendah (${a.id})`,
        message: `${a.name} memiliki saldo ${formatMoney(bal)} (Batas minimum ${formatMoney(10000000)})`,
        time: 'Real-Time Alert',
        targetTab: 'cif' as const,
        severity: bal < 0 ? 'critical' : 'warning',
        badge: 'LOW BAL'
      };
    });

  const inwardSwiftAlerts = swiftMessages
    .filter((m) => m.direction === 'INWARD')
    .map((m) => ({
      id: `SWIFT_${m.id}`,
      type: 'INWARD_SWIFT',
      title: `Inward SWIFT ${m.messageType}`,
      message: `Penerimaan ${m.currency} ${m.amount.toLocaleString('id-ID')} dari ${m.senderName} (${m.senderBic}) u/ ${m.beneficiaryName}`,
      time: m.timestamp.split('T')[0] || 'Hari ini',
      targetTab: 'swift' as const,
      severity: 'info',
      badge: m.messageType
    }));

  const complianceAlertItems = complianceAlerts
    .filter((c) => c.status === 'PENDING')
    .map((c) => ({
      id: `SAR_${c.id}`,
      type: 'COMPLIANCE',
      title: `AML Flag: ${c.id}`,
      message: `${c.type} pada ${c.acc} (${c.amt}) - ${c.flag}`,
      time: c.time,
      targetTab: 'compliance' as const,
      severity: 'critical',
      badge: c.risk
    }));

  const allNotifications = [
    ...lowBalAlerts,
    ...inwardSwiftAlerts,
    ...complianceAlertItems
  ];

  const unreadCount = allNotifications.filter((n) => !readNotificationIds.includes(n.id)).length;

  const handleMarkAllNotificationsRead = () => {
    setReadNotificationIds(allNotifications.map((n) => n.id));
  };

  const handleNotificationClick = (id: string, targetTab: any) => {
    if (!readNotificationIds.includes(id)) {
      setReadNotificationIds((prev) => [...prev, id]);
    }
    setActiveTab(targetTab);
    setShowNotificationDropdown(false);
  };

  // Sync React state to Core Engine on clock/operations ticks
  const updateLocalState = () => {
    setClock(engine.virtualClock);
    setAccounts({ ...engine.accounts });
    setPostings([...engine.postings]);
    setLogs([...engine.logs]);
    setContracts({ ...engine.contracts });
    setSwiftMessages([...engine.swiftMessages]);
  };


  // Run on initial load
  useEffect(() => {
    updateLocalState();
  }, [engine]);

  // Handle standard simulation jumps
  const handleTimeTravel = (days: number) => {
    setIsSimulating(true);
    setSimulatedDaysText(`Processing daily interest accrual & monthly schedule calculations for the next ${days} days...`);
    
    setTimeout(() => {
      engine.advanceTimeByDays(days);
      updateLocalState();
      setIsSimulating(false);
    }, 400);
  };

  // Reset Engine Sandbox
  const handleReset = () => {
    const newEngine = new CoreBankingEngine();
    setEngine(newEngine);
    setSelectedAccount(null);
    setGeneratedContract(null);
  };

  // Sync custom parameter defaults when selected product changes in "Create Account"
  useEffect(() => {
    const contract = contracts[newAccProductId];
    if (contract) {
      const defaults: { [key: string]: string } = {};
      contract.parameters.forEach(p => {
        defaults[p.name] = p.defaultValue;
      });
      setNewAccParams(defaults);
      
      // Auto-generate account ID based on product
      const prefix = newAccProductId.split('_')[0].toUpperCase();
      const num = Math.floor(100 + Math.random() * 900);
      setNewAccId(`ACC-${prefix}-${num}`);
    }
  }, [newAccProductId, contracts]);

  // Handle Account Creation
  const handleCreateAccount = (e: FormEvent) => {
    e.preventDefault();
    if (!newAccId.trim() || !newAccName.trim()) return;

    if (engine.accounts[newAccId]) {
      alert(`Account ID '${newAccId}' is already registered.`);
      return;
    }

    const initialBalances: { [address: string]: number } = { DEFAULT: 0 };
    
    // Setup additional default balance addresses from contract logic
    if (newAccProductId === 'savings_account') {
      initialBalances['ACCRUED_INTEREST_PAYABLE'] = 0;
    } else if (newAccProductId === 'personal_loan') {
      initialBalances['ACCRUED_INTEREST_RECEIVABLE'] = 0;
      // Loan accounts start with negative DEFAULT balance representing the cash disbursed
      const principal = parseInt(newAccParams['loan_principal'] || '10000000', 10);
      initialBalances['DEFAULT'] = -principal;
    }

    const newAccount: Account = {
      id: newAccId.trim(),
      name: newAccName.trim(),
      productId: newAccProductId,
      status: 'ACTIVE',
      createdAt: clock,
      balances: initialBalances,
      instanceParameters: newAccParams
    };

    // If loan account, generate disbursements leg entries
    if (newAccProductId === 'personal_loan') {
      const principal = parseInt(newAccParams['loan_principal'] || '10000000', 10);
      const disbursePosting: Posting = {
        id: `PST-DISB-${newAccId}-${Date.now()}`,
        timestamp: `${clock}T09:00:00Z`,
        description: `Loan Principal Disbursement: ${newAccName}`,
        legs: [
          { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: principal },
          { accountId: newAccId, address: 'DEFAULT', asset: 'IDR', amount: -principal }
        ]
      };
      
      engine.accounts[newAccId] = newAccount;
      engine.processPosting(disbursePosting);
    } else {
      engine.accounts[newAccId] = newAccount;
      engine.logs.push({
        timestamp: clock,
        type: 'SUCCESS',
        message: `New account successfully created: ${newAccName} (${newAccId})`,
        details: `Product: ${contracts[newAccProductId]?.name}. Parameters: ${JSON.stringify(newAccParams)}`
      });
    }

    updateLocalState();
    setShowCreateAccountModal(false);
    setNewAccName('');
  };

  // Toggle account freeze/suspend
  const handleToggleAccountStatus = (id: string, currentStatus: AccountStatus) => {
    const nextStatus: AccountStatus = currentStatus === 'ACTIVE' ? 'FROZEN' : 'ACTIVE';
    engine.accounts[id].status = nextStatus;
    engine.logs.push({
      timestamp: clock,
      type: nextStatus === 'FROZEN' ? 'WARNING' : 'SUCCESS',
      message: `Account status for ${id} changed to ${nextStatus}`,
      details: nextStatus === 'FROZEN' ? 'Debit/credit postings for this account will be automatically rejected by ledger.' : 'Account reactivated for debit/credit postings.'
    });
    updateLocalState();
  };

  // Simple Posting execution
  const handleSimplePostingSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(simpleAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('Transaction amount must be a positive number.');
      return;
    }

    let legs: PostingLeg[] = [];
    let desc = simpleDescription;

    if (opType === 'deposit') {
      // Cash Deposit: Cash Vault moves to Customer DEFAULT Account
      legs = [
        { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: -amountNum },
        { accountId: simpleTargetAcc, address: 'DEFAULT', asset: 'IDR', amount: amountNum }
      ];
      desc = desc || `ATM Cash Deposit to ${accounts[simpleTargetAcc]?.name}`;
    } else if (opType === 'withdraw') {
      // Cash Withdrawal: Customer DEFAULT Account moves to Cash Vault
      legs = [
        { accountId: simpleSourceAcc, address: 'DEFAULT', asset: 'IDR', amount: -amountNum },
        { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: amountNum }
      ];
      desc = desc || `ATM Cash Withdrawal from ${accounts[simpleSourceAcc]?.name}`;
    } else if (opType === 'transfer') {
      if (simpleSourceAcc === simpleTargetAcc) {
        alert('Source and target accounts for transfer cannot be the same.');
        return;
      }
      // Transfer: Source DEFAULT moves to Target DEFAULT
      legs = [
        { accountId: simpleSourceAcc, address: 'DEFAULT', asset: 'IDR', amount: -amountNum },
        { accountId: simpleTargetAcc, address: 'DEFAULT', asset: 'IDR', amount: amountNum }
      ];
      desc = desc || `Book Transfer from ${accounts[simpleSourceAcc]?.name} to ${accounts[simpleTargetAcc]?.name}`;
    }

    const posting: Posting = {
      id: `PST-TX-${Date.now()}`,
      timestamp: `${clock}T12:00:00Z`,
      description: desc,
      legs
    };

    const result = engine.processPosting(posting);
    if (!result.success) {
      alert(result.reason);
    } else {
      updateLocalState();
      setSimpleAmount('');
    }
  };

  // Add leg to custom posting builder
  const handleAddCustomLeg = () => {
    setCustomLegs([
      ...customLegs,
      { accountId: 'ACC-SAVINGS-001', address: 'DEFAULT', asset: 'IDR', amount: 0 }
    ]);
  };

  // Remove leg from custom posting builder
  const handleRemoveCustomLeg = (index: number) => {
    const next = [...customLegs];
    next.splice(index, 1);
    setCustomLegs(next);
  };

  // Update custom leg values
  const handleUpdateCustomLeg = (index: number, key: keyof PostingLeg, value: any) => {
    const next = [...customLegs];
    next[index] = { ...next[index], [key]: value };
    setCustomLegs(next);
  };

  // Execute custom double-entry posting
  const handleCustomPostingSubmit = (e: FormEvent) => {
    e.preventDefault();
    const posting: Posting = {
      id: `PST-MAN-${Date.now()}`,
      timestamp: `${clock}T16:00:00Z`,
      description: customDescription,
      legs: customLegs.map(l => ({ ...l, amount: parseFloat(l.amount as any) || 0 }))
    };

    const result = engine.processPosting(posting);
    if (!result.success) {
      alert(result.reason);
    } else {
      updateLocalState();
      alert('Custom Journal Posting Completed Successfully!');
    }
  };

  // Loan Origination Handler
  const handleOriginateLoanSubmit = (e: FormEvent) => {
    e.preventDefault();
    const principalNum = parseFloat(loanPrincipal);
    if (isNaN(principalNum) || principalNum <= 0) {
      alert('Please enter a valid loan principal amount.');
      return;
    }

    const targetAcc = loanCustomerAccount;
    const loanAccId = `ACC-LOAN-${Date.now().toString().slice(-4)}`;

    // Create loan account entry in engine
    engine.accounts[loanAccId] = {
      id: loanAccId,
      productId: 'loan_commercial_v1',
      name: `Loan: ${accounts[targetAcc]?.name || 'Borrower'}`,
      status: 'ACTIVE',
      balances: {
        'DEFAULT': -principalNum,
        'ACCRUED_INTEREST_RECEIVABLE': 0
      },
      instanceParameters: {
        'interest_rate': loanRatePct,
        'tenure_months': loanTenureMonths
      }
    };

    // Credit borrower account with loan proceeds
    const disburseResult = engine.processPosting({
      id: `PST-LOAN-${Date.now()}`,
      timestamp: `${clock}T10:00:00Z`,
      description: `Loan Origination & Disbursement (${loanTenureMonths}m @ ${loanRatePct}%)`,
      legs: [
        { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: -principalNum },
        { accountId: targetAcc, address: 'DEFAULT', asset: 'IDR', amount: principalNum }
      ]
    });

    if (disburseResult.success) {
      engine.logs.push({
        timestamp: clock,
        type: 'SUCCESS',
        message: `Loan Originated successfully for ${accounts[targetAcc]?.name}`,
        details: `Loan ID: ${loanAccId}, Principal: Rp ${principalNum.toLocaleString('id-ID')}, Interest Rate: ${loanRatePct}% p.a.`
      });
      updateLocalState();
      alert(`Loan Origination Successful!\nDisbursed Rp ${principalNum.toLocaleString('id-ID')} to ${targetAcc}. Loan ID: ${loanAccId}`);
    } else {
      alert(`Loan Origination Failed: ${disburseResult.reason}`);
    }
  };

  // FX Spot Trade Handler
  const handleExecuteFxTradeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const fxAmt = parseFloat(fxAmount);
    if (isNaN(fxAmt) || fxAmt <= 0) {
      alert('Please enter a valid foreign currency amount.');
      return;
    }

    // Determine exchange rate by pair
    let rate = 15500;
    let nostroAcc = NOSTRO_JPMORGAN_USD;
    let foreignAsset = 'USD';

    if (fxPair.includes('EUR')) {
      rate = 16800;
      nostroAcc = NOSTRO_HSBC_EUR;
      foreignAsset = 'EUR';
    } else if (fxPair.includes('SGD')) {
      rate = 11800;
      nostroAcc = NOSTRO_DBS_SGD;
      foreignAsset = 'SGD';
    } else if (fxPair.includes('GBP')) {
      rate = 19900;
      nostroAcc = NOSTRO_JPMORGAN_USD;
      foreignAsset = 'GBP';
    }

    const totalIdr = fxAmt * rate;

    // Execute FX Spot Deal postings
    const result = engine.processPosting({
      id: `PST-FX-${Date.now()}`,
      timestamp: `${clock}T14:30:00Z`,
      description: `FX ${fxAction} ${fxAmt} ${foreignAsset} @ ${rate} IDR`,
      legs: [
        { accountId: fxTargetAccount, address: 'DEFAULT', asset: 'IDR', amount: fxAction === 'BUY' ? -totalIdr : totalIdr },
        { accountId: nostroAcc, address: 'DEFAULT', asset: 'IDR', amount: fxAction === 'BUY' ? totalIdr : -totalIdr }
      ]
    });

    if (result.success) {
      engine.logs.push({
        timestamp: clock,
        type: 'SUCCESS',
        message: `FX Spot ${fxAction} Deal Executed (${fxPair})`,
        details: `${fxAmt} ${foreignAsset} settled at ${rate} IDR/unit. Total IDR Equivalent: Rp ${totalIdr.toLocaleString('id-ID')}`
      });
      updateLocalState();
      alert(`FX Spot Deal Executed!\n${fxAction} ${fxAmt} ${foreignAsset} at rate ${rate}.\nIDR Equivalent: Rp ${totalIdr.toLocaleString('id-ID')}`);
    } else {
      alert(`FX Trade Failed: ${result.reason}`);
    }
  };

  // AML Compliance SAR Action Handler
  const handleComplianceAction = (sarId: string, action: 'CLEARED' | 'FROZEN' | 'REPORTED') => {
    setComplianceAlerts((prev) =>
      prev.map((alertItem) => {
        if (alertItem.id === sarId) {
          if (action === 'FROZEN' && engine.accounts[alertItem.acc]) {
            engine.accounts[alertItem.acc].status = 'FROZEN';
          }
          return { ...alertItem, status: action };
        }
        return alertItem;
      })
    );

    engine.logs.push({
      timestamp: clock,
      type: action === 'CLEARED' ? 'SUCCESS' : 'WARNING',
      message: `AML Alert ${sarId} updated to ${action}`,
      details: `Compliance officer resolved risk alert. Target Account: ${sarId}`
    });

    updateLocalState();
    alert(`Compliance Case ${sarId} updated to ${action}.`);
  };

  // Branch Teller Deposit Handler
  const handleTellerDepositSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(tellerDepositAmount);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid deposit amount.');
      return;
    }

    const res = engine.processPosting({
      id: `PST-TLR-DEP-${Date.now()}`,
      timestamp: `${clock}T11:00:00Z`,
      description: `Branch OTC Cash Deposit to ${tellerDepositAccount}`,
      legs: [
        { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: -amt },
        { accountId: tellerDepositAccount, address: 'DEFAULT', asset: 'IDR', amount: amt }
      ]
    });

    if (res.success) {
      updateLocalState();
      alert(`OTC Cash Deposit Successful!\nCredited Rp ${amt.toLocaleString('id-ID')} to ${tellerDepositAccount}.`);
    } else {
      alert(`Deposit Failed: ${res.reason}`);
    }
  };

  // Branch Teller Withdrawal Handler
  const handleTellerWithdrawSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(tellerWithdrawAmount);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid withdrawal amount.');
      return;
    }

    const res = engine.processPosting({
      id: `PST-TLR-WDR-${Date.now()}`,
      timestamp: `${clock}T11:15:00Z`,
      description: `Branch OTC Cash Withdrawal from ${tellerWithdrawAccount}`,
      legs: [
        { accountId: tellerWithdrawAccount, address: 'DEFAULT', asset: 'IDR', amount: -amt },
        { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: amt }
      ]
    });

    if (res.success) {
      updateLocalState();
      alert(`OTC Cash Withdrawal Successful!\nDebited Rp ${amt.toLocaleString('id-ID')} from ${tellerWithdrawAccount}.`);
    } else {
      alert(`Withdrawal Failed: ${res.reason}`);
    }
  };

  // Rate Policy Update Handler
  const handleUpdateRatePolicySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (engine.contracts['deposit_savings_v1']) {
      engine.contracts['deposit_savings_v1'].parameters.forEach((p) => {
        if (p.name === 'interest_rate') p.defaultValue = policySavingsRate;
      });
    }
    if (engine.contracts['loan_commercial_v1']) {
      engine.contracts['loan_commercial_v1'].parameters.forEach((p) => {
        if (p.name === 'interest_rate') p.defaultValue = policyLoanRate;
      });
    }

    engine.logs.push({
      timestamp: clock,
      type: 'SUCCESS',
      message: 'Interest Rate Policy Updated',
      details: `BI Reference: ${policyBiRate}%, Deposit Yield: ${policySavingsRate}%, Loan Spread: ${policyLoanRate}%`
    });

    updateLocalState();
    alert(`Interest Rate Policy Updated Successfully!\nSavings Rate: ${policySavingsRate}%, Loan Rate: ${policyLoanRate}%`);
  };

  // Add new CIF customer account handler
  const handleCreateCifSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newCifName.trim()) {
      alert('Please enter customer full name.');
      return;
    }

    const cifId = `ACC-CIF-${Date.now().toString().slice(-4)}`;
    const depositAmt = parseFloat(newCifInitialDeposit) || 0;

    engine.accounts[cifId] = {
      id: cifId,
      productId: 'deposit_savings_v1',
      name: newCifName.trim(),
      status: 'ACTIVE',
      balances: {
        'DEFAULT': depositAmt,
        'ACCRUED_INTEREST_PAYABLE': 0
      },
      instanceParameters: {
        'interest_rate': policySavingsRate
      }
    };

    if (depositAmt > 0) {
      engine.processPosting({
        id: `PST-CIF-DEP-${Date.now()}`,
        timestamp: `${clock}T09:00:00Z`,
        description: `Initial Deposit for New CIF (${newCifName.trim()})`,
        legs: [
          { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: -depositAmt },
          { accountId: cifId, address: 'DEFAULT', asset: 'IDR', amount: depositAmt }
        ]
      });
    }

    engine.logs.push({
      timestamp: clock,
      type: 'SUCCESS',
      message: `New CIF Customer Profile Created: ${newCifName} (${cifId})`,
      details: `Initial Deposit: Rp ${depositAmt.toLocaleString('id-ID')}`
    });

    setSelectedAccount(cifId);
    updateLocalState();
    setShowAddCifModal(false);
    setNewCifName('');
    alert(`New CIF Profile Created!\nCustomer ID: ${cifId}\nName: ${newCifName}`);
  };

  // AI Contract Compiler execution via Node API proxy
  const handleCompileAIContract = async (e: FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsCompiling(true);
    setAiError(null);
    setGeneratedContract(null);

    try {
      const response = await fetch('/api/compile-contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.details || errData.error || 'Server error compiling contract.');
      }

      const contractData = await response.json();
      setGeneratedContract(contractData);
    } catch (err: any) {
      setAiError(err.message || 'Failed to call AI compiler.');
    } finally {
      setIsCompiling(false);
    }
  };

  // Inject generated AI smart contract into the running engine product catalog
  const handleDeployAIContract = () => {
    if (!generatedContract) return;

    // Build the Smart Contract object with actual executable hooks
    const newContract: SmartContract = {
      id: generatedContract.id,
      name: generatedContract.name,
      version: generatedContract.version,
      description: generatedContract.description,
      parameters: generatedContract.parameters,
      code: generatedContract.code,
      
      // Dynamic JS hooks compiled at runtime!
      prePostingHook: (posting, account, allAccounts) => {
        try {
          const fn = new Function('posting', 'account', 'allAccounts', generatedContract.prePostingHookJS);
          return fn(posting, account, allAccounts) || { allowed: true };
        } catch (err: any) {
          return { allowed: false, reason: `Runtime Smart Contract Error in Hook: ${err.message}` };
        }
      },
      scheduledEventHook: (eventName, account, currentDate, allAccounts) => {
        try {
          const fn = new Function('eventName', 'account', 'currentDate', 'allAccounts', 'INTERNAL_REVENUE_ACC', 'INTERNAL_EXPENSE_ACC', generatedContract.scheduledEventHookJS);
          return fn(eventName, account, currentDate, allAccounts, INTERNAL_REVENUE_ACC, INTERNAL_EXPENSE_ACC) || [];
        } catch (err) {
          console.error('Scheduled event compiler crash:', err);
          return [];
        }
      }
    };

    engine.addCustomContract(newContract);
    updateLocalState();
    setSelectedProduct(newContract.id);
    setActiveTab('products');
    alert(`Smart Contract '${newContract.name}' successfully deployed to core catalog.`);
  };

  // Trade Finance Operations Handler
  const handleTradeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const acc = accounts[tradeAccount];
    if (!acc) {
      alert('Selected trade account not found.');
      return;
    }

    if (tradeFormType === 'issue') {
      const amount = parseFloat(tradeLcAmount);
      const marginPct = parseFloat(tradeMarginPct) / 100;
      const feePct = parseFloat(tradeFeePct) / 100;
      if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid positive LC amount.');
        return;
      }

      const marginAmount = Math.round(amount * marginPct);
      const feeAmount = Math.round(amount * feePct);

      const currentDefault = acc.balances['DEFAULT'] || 0;
      if (currentDefault < marginAmount + feeAmount) {
        alert(`Insufficient default cash balance (Rp${currentDefault.toLocaleString('id-ID')}) to cover cash margin (Rp${marginAmount.toLocaleString('id-ID')}) and issuance fee (Rp${feeAmount.toLocaleString('id-ID')}).`);
        return;
      }

      const posting: Posting = {
        id: `PST-TRADE-ISSUE-${Date.now()}`,
        timestamp: `${clock}T14:30:00Z`,
        description: `Trade Issuance [${tradeInstrumentType}]: ${tradeBeneficiary} (Ref: ${tradeRefNumber})`,
        legs: [
          { accountId: tradeAccount, address: 'DEFAULT', asset: 'IDR', amount: -marginAmount },
          { accountId: tradeAccount, address: 'CASH_MARGIN', asset: 'IDR', amount: marginAmount },
          { accountId: tradeAccount, address: 'DEFAULT', asset: 'IDR', amount: -feeAmount },
          { accountId: INTERNAL_REVENUE_ACC, address: 'DEFAULT', asset: 'IDR', amount: feeAmount },
          { accountId: tradeAccount, address: 'LC_OUTSTANDING', asset: 'IDR', amount: -amount },
          { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: amount }
        ]
      };

      const result = engine.processPosting(posting);
      if (!result.success) {
        alert(result.reason);
      } else {
        updateLocalState();
        alert(`Trade Instrument '${tradeInstrumentType}' issued successfully!\nMargin Ring-fenced: Rp${marginAmount.toLocaleString('id-ID')}\nFee Collected: Rp${feeAmount.toLocaleString('id-ID')}`);
      }
    } else if (tradeFormType === 'draw') {
      const drawAmt = parseFloat(tradeDrawAmount);
      if (isNaN(drawAmt) || drawAmt <= 0) {
        alert('Please enter a valid drawing amount.');
        return;
      }

      const currentLcObligation = Math.abs(acc.balances['LC_OUTSTANDING'] || 0);
      if (drawAmt > currentLcObligation) {
        alert(`Drawing amount (Rp${drawAmt.toLocaleString('id-ID')}) exceeds outstanding LC obligation (Rp${currentLcObligation.toLocaleString('id-ID')}).`);
        return;
      }

      const currentMargin = acc.balances['CASH_MARGIN'] || 0;
      const marginToRelease = currentLcObligation > 0 ? Math.min(currentMargin, Math.round((drawAmt / currentLcObligation) * currentMargin)) : 0;

      const posting: Posting = {
        id: `PST-TRADE-DRAW-${Date.now()}`,
        timestamp: `${clock}T15:00:00Z`,
        description: `Document Presentation Drawing: ${tradeBeneficiary} (Ref: ${tradeRefNumber})`,
        legs: [
          { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: -drawAmt },
          { accountId: tradeAccount, address: 'LC_OUTSTANDING', asset: 'IDR', amount: drawAmt },
          ...(marginToRelease > 0 ? [
            { accountId: tradeAccount, address: 'CASH_MARGIN', asset: 'IDR', amount: -marginToRelease },
            { accountId: tradeAccount, address: 'DEFAULT', asset: 'IDR', amount: marginToRelease }
          ] : [])
        ]
      };

      const result = engine.processPosting(posting);
      if (!result.success) {
        alert(result.reason);
      } else {
        updateLocalState();
        alert(`Document Presentation Drawing processed successfully!\nAmount Settled: Rp${drawAmt.toLocaleString('id-ID')}\nMargin Released: Rp${marginToRelease.toLocaleString('id-ID')}`);
      }
    } else if (tradeFormType === 'release') {
      const currentMargin = acc.balances['CASH_MARGIN'] || 0;
      const currentLcObligation = acc.balances['LC_OUTSTANDING'] || 0;

      if (currentMargin <= 0 && currentLcObligation === 0) {
        alert('No active cash margin or LC obligation found to release on this account.');
        return;
      }

      const posting: Posting = {
        id: `PST-TRADE-RELEASE-${Date.now()}`,
        timestamp: `${clock}T16:00:00Z`,
        description: `Trade Guarantee Expired / Cancelled - Full Margin & Liability Release (Ref: ${tradeRefNumber})`,
        legs: [
          ...(currentMargin > 0 ? [
            { accountId: tradeAccount, address: 'CASH_MARGIN', asset: 'IDR', amount: -currentMargin },
            { accountId: tradeAccount, address: 'DEFAULT', asset: 'IDR', amount: currentMargin }
          ] : []),
          ...(currentLcObligation < 0 ? [
            { accountId: tradeAccount, address: 'LC_OUTSTANDING', asset: 'IDR', amount: Math.abs(currentLcObligation) },
            { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: currentLcObligation }
          ] : [])
        ]
      };

      const result = engine.processPosting(posting);
      if (!result.success) {
        alert(result.reason);
      } else {
        updateLocalState();
        alert(`Trade Facility released and closed successfully!\nCash Margin Returned: Rp${currentMargin.toLocaleString('id-ID')}`);
      }
    }
  };

  // SWIFT Outward Transfer Submission Handler
  const handleSendOutwardSwift = (e: FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(outwardAmount) || 0;
    if (amt <= 0) {
      alert('Please enter a valid transfer amount.');
      return;
    }

    const res = engine.sendOutwardSwiftMT103({
      senderAccount: outwardSenderAccount,
      beneficiaryName: outwardBeneficiaryName,
      beneficiaryAccountOrIban: outwardBeneficiaryAccount,
      beneficiaryBic: outwardBeneficiaryBic,
      currency: outwardCurrency,
      amount: amt,
      exchangeRate: parseFloat(outwardFxRate) || 1,
      nostroAccountId: outwardNostro,
      chargeBearer: outwardChargeBearer,
      cableFee: parseFloat(outwardCableFee) || 0,
      remittanceInfo: outwardRemittanceInfo
    });

    if (!res.success) {
      alert(`SWIFT Outward Error: ${res.reason}`);
    } else {
      updateLocalState();
      if (res.swiftMessage) {
        setSelectedSwiftMsg(res.swiftMessage);
      }
      alert(`SWIFT MT103 Wire Transferred & ACK Received!\nMessage ID: ${res.swiftMessage?.id}\nAmount: ${outwardCurrency} ${amt.toLocaleString('id-ID')}`);
    }
  };

  // SWIFT Inward Remittance Submission Handler
  const handleReceiveInwardSwift = (e: FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(inwardAmount) || 0;
    if (amt <= 0) {
      alert('Please enter a valid remittance amount.');
      return;
    }

    const res = engine.receiveInwardSwiftMT103({
      senderBic: inwardSenderBic,
      senderName: inwardSenderName,
      beneficiaryAccount: inwardBeneficiaryAccount,
      currency: inwardCurrency,
      amount: amt,
      exchangeRate: parseFloat(inwardFxRate) || 1,
      nostroAccountId: inwardNostro,
      remittanceInfo: inwardRemittanceInfo
    });

    if (!res.success) {
      alert(`SWIFT Inward Error: ${res.reason}`);
    } else {
      updateLocalState();
      if (res.swiftMessage) {
        setSelectedSwiftMsg(res.swiftMessage);
      }
      alert(`SWIFT MT103 Inward Remittance Settled!\nMessage ID: ${res.swiftMessage?.id}\nAmount: ${inwardCurrency} ${amt.toLocaleString('id-ID')}`);
    }
  };

  const handleCopySwiftPayload = (payload: string, msgId: string) => {
    navigator.clipboard.writeText(payload);
    setCopiedSwiftId(msgId);
    setTimeout(() => setCopiedSwiftId(null), 2000);
  };


  // Math totals for the ledger financial statistics
  const calculateGLStats = () => {
    let cashReserves = accounts[INTERNAL_CASH_ACC]?.balances['DEFAULT'] || 0;
    
    // Assets: Interbank Cash Reserves + Sum of customer outstanding loan debts
    let loanOutstanding = (Object.values(accounts) as Account[])
      .filter(a => a.productId === 'personal_loan')
      .reduce((sum, a) => sum + Math.max(0, -(a.balances['DEFAULT'] || 0)), 0);
      
    const totalAssets = cashReserves + loanOutstanding;

    // Liabilities: Sum of positive customer cash balances
    const totalLiabilities = (Object.values(accounts) as Account[])
      .filter(a => a.productId === 'savings_account' || a.productId === 'current_account')
      .reduce((sum, a) => {
        const bal = a.balances['DEFAULT'] || 0;
        const accrued = a.balances['ACCRUED_INTEREST_PAYABLE'] || 0;
        return sum + Math.max(0, bal) + Math.max(0, accrued);
      }, 0);

    const totalRevenue = accounts[INTERNAL_REVENUE_ACC]?.balances['DEFAULT'] || 0;
    const totalExpenses = Math.abs(accounts[INTERNAL_EXPENSE_ACC]?.balances['DEFAULT'] || 0);
    const netProfit = totalRevenue - totalExpenses;

    return {
      totalAssets,
      totalLiabilities,
      netProfit,
      isBalanced: Math.abs(totalAssets - (totalLiabilities + (10000000000 + netProfit))) < 10000 // Cash start: 10B
    };
  };

  const glStats = calculateGLStats();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased select-none overflow-x-hidden">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 md:px-10 py-4 flex flex-col md:flex-row items-center justify-between gap-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
            <div className="w-4 h-4 border-2 border-white rotate-45"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tighter text-xl text-slate-900">VAULT</span>
              <span className="text-[10px] bg-slate-100 text-slate-600 font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-slate-200">Core Ledger</span>
              <span className="px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 rounded-full text-[10px] font-bold text-emerald-600 uppercase tracking-tight flex items-center gap-1.5 ml-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Thought Machine Smart Contract & Dual-Entry Ledger Engine</p>
          </div>
        </div>

        {/* Dynamic Simulation Time Controls & Quick Info */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-200 p-1.5 rounded-xl">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-xs text-xs font-semibold text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-slate-900" />
            <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Virtual Clock:</span>
            <span className="text-slate-900 font-mono font-bold tracking-wider">{clock}</span>
          </div>

          {/* Global Currency Setting Control Button */}
          <button
            onClick={() => setShowCurrencySettingsModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg shadow-xs text-xs font-semibold text-slate-800 transition group"
            title="Setting Mata Uang & Exchange Rates"
          >
            <Globe className="w-3.5 h-3.5 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Mata Uang:</span>
            <span className="text-slate-900 font-mono font-bold">{primaryCurrency} ({currencySymbols[primaryCurrency] || primaryCurrency})</span>
            <Settings className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 ml-0.5" />
          </button>

          {/* Header Notification Bell & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
              className="relative p-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg shadow-xs text-slate-700 transition flex items-center justify-center group"
              title="Alert & Notification Center"
            >
              <Bell className="w-4 h-4 text-slate-800 group-hover:scale-110 transition-transform" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white font-bold text-[10px] rounded-full flex items-center justify-center shadow-xs border-2 border-white animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            {showNotificationDropdown && (
              <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-xs tracking-tight">Alert & Notification Center</span>
                    <span className="bg-slate-800 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-700">
                      {allNotifications.length} Alert
                    </span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllNotificationsRead}
                      className="text-[10px] font-bold text-slate-300 hover:text-white flex items-center gap-1 transition bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg border border-slate-700"
                    >
                      <CheckCheck className="w-3 h-3 text-emerald-400" /> Tandai Dibaca
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {allNotifications.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 text-xs">
                      Tidak ada alert atau pemberitahuan aktif.
                    </div>
                  ) : (
                    allNotifications.map((notif) => {
                      const isUnread = !readNotificationIds.includes(notif.id);
                      return (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif.id, notif.targetTab)}
                          className={`p-3.5 hover:bg-slate-50 transition cursor-pointer flex items-start justify-between gap-3 ${
                            isUnread ? 'bg-amber-50/40 border-l-4 border-l-amber-500' : ''
                          }`}
                        >
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                notif.severity === 'critical'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : notif.severity === 'warning'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-blue-100 text-blue-800 border border-blue-200'
                              }`}>
                                {notif.badge}
                              </span>
                              <span className="font-bold text-xs text-slate-900 line-clamp-1">{notif.title}</span>
                              {isUnread && (
                                <span className="w-2 h-2 bg-rose-600 rounded-full flex-shrink-0 ml-auto"></span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 leading-snug">{notif.message}</p>
                            <span className="text-[10px] text-slate-400 font-mono block pt-0.5">{notif.time}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0 self-center" />
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                  <button
                    onClick={() => setShowNotificationDropdown(false)}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800"
                  >
                    Tutup Popover
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleTimeTravel(1)}
              disabled={isSimulating}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 disabled:opacity-50 text-xs font-medium rounded-lg border border-slate-200 transition flex items-center gap-1 shadow-xs"
            >
              <Clock className="w-3.5 h-3.5" /> +1 Day
            </button>
            <button
              onClick={() => handleTimeTravel(7)}
              disabled={isSimulating}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 disabled:opacity-50 text-xs font-medium rounded-lg border border-slate-200 transition flex items-center gap-1 shadow-xs"
            >
              <Clock className="w-3.5 h-3.5" /> +7 Days
            </button>
            <button
              onClick={() => handleTimeTravel(30)}
              disabled={isSimulating}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-50 text-xs font-bold rounded-lg transition flex items-center gap-1 shadow-sm"
            >
              <Play className="w-3.5 h-3.5" /> +30 Days
            </button>
            <button
              onClick={handleReset}
              title="Reset Sandbox"
              className="p-1.5 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg border border-slate-200 hover:border-rose-200 transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Currency Settings Modal */}
      {showCurrencySettingsModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-lg space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold">
                  <Globe className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Pengaturan Mata Uang & Benchmark Rate</h3>
                  <p className="text-xs text-slate-500">Konfigurasi base currency tampilan & matriks kurs valuta asing ledger</p>
                </div>
              </div>
              <button onClick={() => setShowCurrencySettingsModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Select Primary Base Currency */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Base Display Currency (Mata Uang Utama System)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: 'IDR', name: 'Rupiah (IDR)', symbol: 'Rp' },
                    { code: 'USD', name: 'US Dollar (USD)', symbol: '$' },
                    { code: 'EUR', name: 'Euro (EUR)', symbol: '€' },
                    { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
                    { code: 'GBP', name: 'Poundsterling (GBP)', symbol: '£' },
                    { code: 'JPY', name: 'Japanese Yen (JPY)', symbol: '¥' },
                  ].map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setPrimaryCurrency(c.code)}
                      className={`p-3 rounded-xl border text-left transition ${
                        primaryCurrency === c.code
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold">{c.code} ({c.symbol})</div>
                      <div className={`text-[10px] mt-0.5 truncate ${primaryCurrency === c.code ? 'text-slate-300' : 'text-slate-500'}`}>
                        {c.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Exchange Rates Editor */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Matriks Kurs Interbank (Terhadap 1 IDR)
                </label>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[11px] font-medium text-slate-600 block mb-1">1 USD = IDR</span>
                    <input
                      type="number"
                      value={exchangeRates['USD']}
                      onChange={(e) => setExchangeRates(prev => ({ ...prev, USD: parseFloat(e.target.value) || 1 }))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-medium text-slate-600 block mb-1">1 EUR = IDR</span>
                    <input
                      type="number"
                      value={exchangeRates['EUR']}
                      onChange={(e) => setExchangeRates(prev => ({ ...prev, EUR: parseFloat(e.target.value) || 1 }))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-medium text-slate-600 block mb-1">1 SGD = IDR</span>
                    <input
                      type="number"
                      value={exchangeRates['SGD']}
                      onChange={(e) => setExchangeRates(prev => ({ ...prev, SGD: parseFloat(e.target.value) || 1 }))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-medium text-slate-600 block mb-1">1 GBP = IDR</span>
                    <input
                      type="number"
                      value={exchangeRates['GBP']}
                      onChange={(e) => setExchangeRates(prev => ({ ...prev, GBP: parseFloat(e.target.value) || 1 }))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Custom Symbol Setting */}
              <div className="pt-2 border-t border-slate-100">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Custom Symbol untuk {primaryCurrency}
                </label>
                <input
                  type="text"
                  value={currencySymbols[primaryCurrency] || ''}
                  onChange={(e) => setCurrencySymbols(prev => ({ ...prev, [primaryCurrency]: e.target.value }))}
                  placeholder="Simbol mata uang (contoh: Rp, $, €)"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              {/* Formatting Preview Box */}
              <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Pratinjau Format Saldo:</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {formatMoney(1250500000)}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCurrencySettingsModal(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 transition"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCurrencySettingsModal(false);
                  alert(`Setting Mata Uang diperbarui! Base Currency: ${primaryCurrency} (${currencySymbols[primaryCurrency] || primaryCurrency})`);
                }}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow-xs"
              >
                Simpan & Terapkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulator Loader overlay */}
      {isSimulating && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl max-w-md w-full border border-slate-200 text-center flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
              <Cpu className="w-5 h-5 text-slate-900 absolute" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Calculating Realtime Ledger...</h3>
              <p className="text-xs text-slate-500 mt-1">{simulatedDaysText}</p>
            </div>
          </div>
        </div>
      )}

      {/* General Ledger Realtime Performance Banner */}
      <section className="bg-slate-900 text-white px-8 py-5 flex flex-wrap items-center justify-between gap-6 border-b border-slate-800 flex-shrink-0">
        <div className="flex flex-wrap items-center gap-8">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Total Assets (Bank GL)</div>
            <div className="text-xl font-bold font-mono tracking-tight text-emerald-400">
              {formatMoney(glStats.totalAssets)}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800 hidden md:block"></div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Total Liabilities (Deposits)</div>
            <div className="text-xl font-bold font-mono tracking-tight text-blue-300">
              {formatMoney(glStats.totalLiabilities)}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800 hidden md:block"></div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Net Profit/Loss (Bank P&L)</div>
            <div className="text-xl font-bold font-mono tracking-tight text-amber-400">
              {glStats.netProfit >= 0 ? '+' : ''}{formatMoney(glStats.netProfit)}
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div>
            <div className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Ledger Integrity</div>
            <div className="text-xs text-emerald-400 font-medium font-mono">Double-Entry Balanced</div>
          </div>
        </div>
      </section>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        {/* Navigation Sidebar (Thought Machine Core Vault Theme - Clean Light / Slate Accent) */}
        <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-4 flex flex-col gap-1 flex-shrink-0 text-slate-700 overflow-y-auto max-h-[calc(100vh-140px)]">
          {/* Header Role Badge */}
          <div className="flex items-center gap-2.5 px-3 py-2 mb-2 bg-slate-50 border border-slate-200/80 rounded-xl">
            <div className="p-1 bg-slate-900 rounded-md text-emerald-400">
              <Shield className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role</div>
              <div className="text-xs font-bold text-slate-900">System Administrator</div>
            </div>
          </div>

          {/* Section 1: Core Engine */}
          <div className="px-3 pt-2 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
            <span>Vault Core Engine</span>
            <Code2 className="w-3 h-3 text-slate-400" />
          </div>

          {[
            { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutGrid },
            { id: 'products', label: 'Smart Products & Smart Contracts', icon: Code2 },
            { id: 'cif', label: 'Customer 360 (CIF)', icon: Users },
            { id: 'accounts', label: 'Accounts & Deposits', icon: CreditCard },
            { id: 'operations', label: 'Postings Pipeline', icon: ArrowLeftRight },
            { id: 'ledger', label: 'General Ledger & P&L', icon: BookOpen },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {/* Section 2: Payments & Markets */}
          <div className="px-3 pt-3 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
            <span>Payments & Markets</span>
            <Globe className="w-3 h-3 text-slate-400" />
          </div>

          {[
            { id: 'swift', label: 'Payment Hub & SWIFT', icon: Send },
            { id: 'trade_finance', label: 'Trade Finance & Guarantees', icon: Briefcase },
            { id: 'treasury', label: 'Treasury & FX Market', icon: TrendingUp },
            { id: 'loans', label: 'Loan Origination', icon: Landmark },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {/* Section 3: Operations & Governance */}
          <div className="px-3 pt-3 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
            <span>Operations & Governance</span>
            <ShieldAlert className="w-3 h-3 text-slate-400" />
          </div>

          {[
            { id: 'compliance', label: 'AML & Compliance', icon: ShieldAlert, badge: '8' },
            { id: 'teller', label: 'Branch Teller Desk', icon: Calculator },
            { id: 'rates', label: 'Interest Rate Management', icon: Percent },
            { id: 'realtime_stream', label: 'Real-Time Streaming Engine', icon: Activity },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold font-mono px-1.5 py-0.2 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Section 4: Intelligence & API */}
          <div className="px-3 pt-3 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
            <span>Contract Logic</span>
            <Sparkles className="w-3 h-3 text-slate-400" />
          </div>

          {[
            { id: 'ai_compiler', label: 'AI Contract Compiler', icon: Sparkles },
            { id: 'api_monitoring', label: 'API Gateway & Monitoring', icon: Cpu },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="mt-auto pt-4 border-t border-slate-100 px-3 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                VAULT NODE v4.8
              </span>
              <span className="text-emerald-600 font-bold">ONLINE</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Promo warning / system status banner */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-start gap-4">
                <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 text-slate-900 mt-0.5">
                  <Info className="w-4 h-4 text-slate-700" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Vault Core Operating System Sandbox</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Use virtual clock controls in the header to fast-forward daily and monthly simulations. Vault Core smart contracts automatically execute daily interest accruals, loan principal billing, and late fee charges simultaneously.
                  </p>
                </div>
              </div>

              {/* Account Quick Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:border-slate-300 transition">
                  <div className="flex items-center justify-between mb-4">
                    <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-slate-200">Savings Account</span>
                    <Coins className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="text-2xl font-bold font-mono text-slate-900">
                    Rp{(accounts['ACC-SAVINGS-001']?.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Budi Santoso (ACC-SAVINGS-001)</p>
                  <div className="text-[10px] text-slate-400 mt-4 pt-3 border-t border-slate-100 flex justify-between font-mono">
                    <span>Accrued: Rp{(accounts['ACC-SAVINGS-001']?.balances['ACCRUED_INTEREST_PAYABLE'] || 0).toLocaleString('id-ID')}</span>
                    <span className="text-slate-600 font-bold">6% p.a.</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:border-slate-300 transition">
                  <div className="flex items-center justify-between mb-4">
                    <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-amber-200">Loan Asset</span>
                    <Building2 className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="text-2xl font-bold font-mono text-slate-900">
                    Rp{(accounts['ACC-LOAN-002']?.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Rian Wijaya (ACC-LOAN-002)</p>
                  <div className="text-[10px] text-slate-400 mt-4 pt-3 border-t border-slate-100 flex justify-between font-mono">
                    <span>Accrued interest: Rp{(accounts['ACC-LOAN-002']?.balances['ACCRUED_INTEREST_RECEIVABLE'] || 0).toLocaleString('id-ID')}</span>
                    <span className="text-amber-700 font-bold">4.5M/mo</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:border-slate-300 transition">
                  <div className="flex items-center justify-between mb-4">
                    <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-rose-200">Credit Card</span>
                    <Layers className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="text-2xl font-bold font-mono text-slate-900">
                    Rp{(accounts['ACC-CARD-003']?.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Siti Aminah (ACC-CARD-003)</p>
                  <div className="text-[10px] text-slate-400 mt-4 pt-3 border-t border-slate-100 flex justify-between font-mono">
                    <span>Outstanding: Rp{Math.abs(accounts['ACC-CARD-003']?.balances['DEFAULT'] || 0).toLocaleString('id-ID')}</span>
                    <span className="text-rose-700 font-bold">Limit: 20M</span>
                  </div>
                </div>
              </div>

              {/* General Ledger Balances Section */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="border-b border-slate-100 px-6 py-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-xs">
                      GL
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">General Ledger & Bank Liquidity Reserves</h3>
                      <p className="text-xs text-slate-400">Internal Accounts Balance Sheet State</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono font-bold uppercase border border-slate-200">
                    Real-time Reporting
                  </span>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Main Cash Vault (Interbank)</h5>
                    <p className="text-xl font-bold font-mono text-slate-900">
                      Rp{(accounts[INTERNAL_CASH_ACC]?.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-2">Physical cash reserves & external settlement.</p>
                  </div>
                  <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Operational Income (GL Revenue)</h5>
                    <p className="text-xl font-bold font-mono text-emerald-600">
                      Rp{(accounts[INTERNAL_REVENUE_ACC]?.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-2">Income from admin fees, late penalties, and loan interest.</p>
                  </div>
                  <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Operational Expense (GL Expense)</h5>
                    <p className="text-xl font-bold font-mono text-rose-600">
                      Rp{Math.abs(accounts[INTERNAL_EXPENSE_ACC]?.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-2">Expense for daily customer deposit interest payments.</p>
                  </div>
                </div>
              </div>

              {/* Recent activity stream */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="border-b border-slate-100 px-6 py-5 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Live Postings & Engine Stream</h3>
                  <button
                    onClick={() => setActiveTab('ledger')}
                    className="text-xs font-bold text-slate-900 hover:text-slate-600 transition"
                  >
                    View Full Ledger &rarr;
                  </button>
                </div>
                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {logs.slice().reverse().slice(0, 6).map((log, i) => (
                    <div key={i} className="p-5 hover:bg-slate-50/70 transition flex items-start gap-4">
                      {log.type === 'SUCCESS' && <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />}
                      {log.type === 'POSTING' && <Coins className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />}
                      {log.type === 'WARNING' && <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />}
                      {log.type === 'INFO' && <Clock className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-xs font-bold text-slate-900">{log.message}</p>
                          <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">{log.timestamp}</span>
                        </div>
                        {log.details && <p className="text-xs font-mono text-slate-500 mt-1 truncate">{log.details}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Products List */}
              <div className="lg:col-span-1 space-y-4">
                <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-2">Product Catalog</div>
                {(Object.values(contracts) as SmartContract[]).map(product => (
                  <button
                    key={product.id}
                    onClick={() => setSelectedProduct(product.id)}
                    className={`w-full text-left p-5 rounded-2xl border transition flex flex-col gap-2 ${
                      selectedProduct === product.id
                        ? 'bg-white border-slate-900 shadow-sm ring-1 ring-slate-900/10'
                        : 'bg-white hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900">{product.name}</span>
                      <span className="bg-slate-100 text-slate-600 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-slate-200">v{product.version}</span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">{product.description}</p>
                    <div className="text-[10px] text-slate-400 font-mono mt-1">ID: {product.id}</div>
                  </button>
                ))}
              </div>

              {/* Product Code Viewer */}
              <div className="lg:col-span-2 space-y-6">
                {contracts[selectedProduct] && (
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    <div className="border-b border-slate-100 bg-white px-6 py-5 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{contracts[selectedProduct].name}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Product Smart Contract Source Code (Python DSL)</p>
                      </div>
                      <span className="bg-slate-900 text-white text-[10px] font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5" /> Compiled Bytecode
                      </span>
                    </div>

                    {/* Parameters Panel */}
                    <div className="border-b border-slate-100 p-6 bg-slate-50/50">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Product Configurable Parameters</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {contracts[selectedProduct].parameters.map((param, idx) => (
                          <div key={idx} className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-mono text-xs font-bold text-slate-900">{param.name}</span>
                              <span className="text-[9px] font-bold font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase border border-slate-200">{param.type}</span>
                            </div>
                            <p className="text-xs font-semibold text-slate-800 mb-1">Default: <span className="font-mono text-slate-900">{param.defaultValue}</span></p>
                            <p className="text-[11px] text-slate-500">{param.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Syntax Highlighted Code Viewer */}
                    <div className="p-6 bg-slate-900 text-slate-300 font-mono text-xs overflow-x-auto max-h-[480px]">
                      <pre className="leading-relaxed">{contracts[selectedProduct].code.trim()}</pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ACCOUNTS */}
          {activeTab === 'accounts' && (
            <div className="space-y-6">
              {/* Operations Control Header */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="Search account name or ID..."
                    value={searchAccountQuery}
                    onChange={(e) => setSearchAccountQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 font-mono"
                  />
                </div>

                <button
                  onClick={() => setShowCreateAccountModal(true)}
                  className="w-full md:w-auto px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Open New Account
                </button>
              </div>

              {/* Accounts Matrix */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* List portion */}
                <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="px-6 py-4 border-b border-slate-100 bg-white font-bold text-slate-400 text-[10px] uppercase tracking-widest">
                    Accounts Ledger
                  </div>
                  <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                    {(Object.values(accounts) as Account[])
                      .filter(acc => !acc.isInternal) // Show customer accounts
                      .filter(acc => acc.name.toLowerCase().includes(searchAccountQuery.toLowerCase()) || acc.id.includes(searchAccountQuery))
                      .map(acc => (
                        <button
                          key={acc.id}
                          onClick={() => setSelectedAccount(acc.id)}
                          className={`w-full text-left p-5 hover:bg-slate-50 transition flex items-center justify-between ${
                            selectedAccount === acc.id ? 'bg-slate-50 border-l-4 border-slate-900' : ''
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-bold text-sm text-slate-900 truncate">{acc.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">{acc.id}</div>
                            <span className="inline-block bg-slate-100 text-slate-600 text-[9px] font-mono font-bold px-2 py-0.5 mt-2 rounded border border-slate-200">
                              {contracts[acc.productId]?.name || acc.productId}
                            </span>
                          </div>
                          <div className="text-right flex flex-col items-end flex-shrink-0">
                            <span className="font-bold text-sm text-slate-900 font-mono">
                              Rp{(acc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                            </span>
                            <span className={`text-[9px] font-bold font-mono px-2 py-0.5 mt-2 rounded-full uppercase tracking-wider ${
                              acc.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {acc.status}
                            </span>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>

                {/* Inspect Portion */}
                <div className="lg:col-span-2 space-y-6">
                  {selectedAccount && accounts[selectedAccount] ? (
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8 space-y-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
                        <div>
                          <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-slate-200">
                            {contracts[accounts[selectedAccount].productId]?.name}
                          </span>
                          <h3 className="text-xl font-bold text-slate-900 mt-2">{accounts[selectedAccount].name}</h3>
                          <p className="text-xs text-slate-400 font-mono mt-0.5">Account ID: {selectedAccount}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleAccountStatus(selectedAccount, accounts[selectedAccount].status)}
                            className={`px-4 py-2 text-xs font-bold rounded-xl border transition flex items-center gap-2 ${
                              accounts[selectedAccount].status === 'ACTIVE'
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            {accounts[selectedAccount].status === 'ACTIVE' ? (
                              <>
                                <Lock className="w-3.5 h-3.5" /> Freeze Account
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3.5 h-3.5" /> Unfreeze Account
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Multi-Address & Multi-Currency Balance Breakdowns */}
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Multi-Address & Multi-Currency Balance Breakdowns (Realtime)</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.keys(accounts[selectedAccount].balances).map((addressKey, index) => {
                            const isMultiKey = addressKey.includes(':');
                            const [address, asset = 'IDR'] = isMultiKey ? addressKey.split(':') : [addressKey, 'IDR'];
                            const amount = accounts[selectedAccount].balances[addressKey] || 0;
                            const symbol = asset === 'USD' ? '$' : asset === 'EUR' ? '€' : asset === 'GBP' ? '£' : 'Rp';
                            return (
                              <div key={index} className="p-5 bg-slate-50 border border-slate-200 rounded-xl">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">{address}</span>
                                  <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded border ${
                                    asset === 'USD' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                    asset === 'EUR' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                                    asset === 'SGD' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                    'bg-white text-slate-600 border-slate-200'
                                  }`}>{asset}</span>
                                </div>
                                <p className="text-xl font-bold font-mono text-slate-900 mt-3">
                                  {symbol}{amount.toLocaleString('id-ID')}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Custom override settings */}
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Instance Parameter Configuration</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.entries(accounts[selectedAccount].instanceParameters).map(([key, value]) => (
                            <div key={key} className="flex justify-between items-center p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                              <span className="font-medium text-slate-600">{key}</span>
                              <span className="font-bold text-slate-900 font-mono">{value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400">
                      <Users className="w-12 h-12 mx-auto mb-3 text-slate-300 stroke-1" />
                      <p className="text-sm font-semibold text-slate-600">No Account Selected</p>
                      <p className="text-xs text-slate-400 mt-1">Select an account on the left to view multi-address balance details.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Creation Form */}
              {showCreateAccountModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                      <h3 className="text-base font-bold text-slate-900">Open New Customer Account</h3>
                      <button
                        onClick={() => setShowCreateAccountModal(false)}
                        className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1"
                      >
                        Close
                      </button>
                    </div>

                    <form onSubmit={handleCreateAccount} className="space-y-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Smart Product Contract</label>
                        <select
                          value={newAccProductId}
                          onChange={(e) => setNewAccProductId(e.target.value)}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                        >
                          {(Object.values(contracts) as SmartContract[]).map(product => (
                            <option key={product.id} value={product.id}>
                              {product.name} (v{product.version})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Account ID (Auto Generated)</label>
                        <input
                          type="text"
                          required
                          value={newAccId}
                          onChange={(e) => setNewAccId(e.target.value)}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Customer / Entity Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Budi Santoso"
                          value={newAccName}
                          onChange={(e) => setNewAccName(e.target.value)}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                        />
                      </div>

                      {/* Customize parameters overrides */}
                      {contracts[newAccProductId] && contracts[newAccProductId].parameters.length > 0 && (
                        <div className="border-t border-slate-100 pt-5">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Instance Parameters</label>
                          <div className="space-y-3">
                            {contracts[newAccProductId].parameters.map((param) => (
                              <div key={param.name}>
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs font-semibold text-slate-700">{param.displayName}</span>
                                  <span className="text-[10px] text-slate-400 font-mono">{param.name}</span>
                                </div>
                                <input
                                  type={param.type === 'INTEGER' ? 'number' : 'text'}
                                  required
                                  value={newAccParams[param.name] || ''}
                                  onChange={(e) => setNewAccParams({ ...newAccParams, [param.name]: e.target.value })}
                                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none font-mono"
                                />
                                <p className="text-[10px] text-slate-400 mt-1">{param.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="border-t border-slate-100 pt-5 flex gap-3">
                        <button
                          type="button"
                          onClick={() => setShowCreateAccountModal(false)}
                          className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow-sm"
                        >
                          Open Account
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: OPERATIONS */}
          {activeTab === 'operations' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Form controls */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm p-6 space-y-5">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4 text-slate-900" />
                    Ledger Postings Pipeline
                  </h3>

                  {/* Selector options */}
                  <div className="flex border border-slate-200 bg-slate-50 rounded-xl p-1 gap-1">
                    <button
                      onClick={() => setOpType('deposit')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                        opType === 'deposit' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Deposit
                    </button>
                    <button
                      onClick={() => setOpType('withdraw')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                        opType === 'withdraw' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Withdraw
                    </button>
                    <button
                      onClick={() => setOpType('transfer')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                        opType === 'transfer' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Transfer
                    </button>
                  </div>

                  <form onSubmit={handleSimplePostingSubmit} className="space-y-4">
                    {opType !== 'deposit' && (
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Source Account (Debit)</label>
                        <select
                          value={simpleSourceAcc}
                          onChange={(e) => setSimpleSourceAcc(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        >
                          {(Object.values(accounts) as Account[])
                            .filter(acc => !acc.isInternal)
                            .map(acc => (
                              <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.id}) - Rp{(acc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}

                    {opType !== 'withdraw' && (
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Destination Account (Credit)</label>
                        <select
                          value={simpleTargetAcc}
                          onChange={(e) => setSimpleTargetAcc(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        >
                          {(Object.values(accounts) as Account[])
                            .filter(acc => !acc.isInternal)
                            .map(acc => (
                              <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.id}) - Rp{(acc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Transaction Amount (Rupiah)</label>
                      <input
                        type="number"
                        required
                        value={simpleAmount}
                        onChange={(e) => setSimpleAmount(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Posting Narrative</label>
                      <input
                        type="text"
                        placeholder="e.g. Loan installment payment"
                        value={simpleDescription}
                        onChange={(e) => setSimpleDescription(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow-sm"
                    >
                      Post Instruction Entries
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Manual Multi-Leg custom builder */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm p-6 md:p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Advanced Double-Entry Manual Posting</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Sum of all Debit and Credit Legs across accounts must equal 0 (Balanced).</p>
                    </div>
                    <button
                      onClick={handleAddCustomLeg}
                      className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Leg
                    </button>
                  </div>

                  <form onSubmit={handleCustomPostingSubmit} className="space-y-5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Journal Narrative</label>
                      <input
                        type="text"
                        required
                        value={customDescription}
                        onChange={(e) => setCustomDescription(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-3">
                      {customLegs.map((leg, idx) => (
                        <div key={idx} className="flex flex-wrap items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                          <div className="flex-1 min-w-[200px]">
                            <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Target Account</label>
                            <select
                              value={leg.accountId}
                              onChange={(e) => handleUpdateCustomLeg(idx, 'accountId', e.target.value)}
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                            >
                              <option disabled>-- CUSTOMER ACCOUNTS --</option>
                              {(Object.values(accounts) as Account[]).filter(a => !a.isInternal).map(acc => (
                                <option key={acc.id} value={acc.id}>{acc.name} ({acc.id})</option>
                              ))}
                              <option disabled>-- INTERNAL ACCOUNTS --</option>
                              {(Object.values(accounts) as Account[]).filter(a => a.isInternal).map(acc => (
                                <option key={acc.id} value={acc.id}>{acc.name} ({acc.id})</option>
                              ))}
                            </select>
                          </div>

                          <div className="w-28">
                            <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Address</label>
                            <select
                              value={leg.address}
                              onChange={(e) => handleUpdateCustomLeg(idx, 'address', e.target.value)}
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                            >
                              <option value="DEFAULT">DEFAULT</option>
                              <option value="ACCRUED_INTEREST_PAYABLE">ACCRUED_INTEREST_PAYABLE</option>
                              <option value="ACCRUED_INTEREST_RECEIVABLE">ACCRUED_INTEREST_RECEIVABLE</option>
                            </select>
                          </div>

                          <div className="w-24">
                            <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Asset</label>
                            <select
                              value={leg.asset || 'IDR'}
                              onChange={(e) => handleUpdateCustomLeg(idx, 'asset', e.target.value)}
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold"
                            >
                              <option value="IDR">IDR</option>
                              <option value="USD">USD</option>
                              <option value="EUR">EUR</option>
                              <option value="SGD">SGD</option>
                              <option value="JPY">JPY</option>
                            </select>
                          </div>

                          {leg.asset && leg.asset !== 'IDR' && (
                            <div className="w-28">
                              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">FX Rate (IDR)</label>
                              <input
                                type="number"
                                placeholder="15500"
                                value={leg.exchangeRate || ''}
                                onChange={(e) => handleUpdateCustomLeg(idx, 'exchangeRate', parseFloat(e.target.value) || undefined)}
                                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                              />
                            </div>
                          )}

                          <div className="w-32">
                            <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Amount (+Cr, -Dr)</label>
                            <input
                              type="number"
                              required
                              value={leg.amount}
                              onChange={(e) => handleUpdateCustomLeg(idx, 'amount', e.target.value)}
                              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveCustomLeg(idx)}
                            disabled={customLegs.length <= 2}
                            className="p-1 hover:bg-rose-50 text-rose-500 rounded disabled:opacity-30 mt-4"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Ledger safety validator indicator */}
                    {(() => {
                      const assetSums: { [asset: string]: number } = {};
                      let baseSum = 0;
                      customLegs.forEach(l => {
                        const asset = (l.asset || 'IDR').toUpperCase();
                        const amt = parseFloat(l.amount as any) || 0;
                        assetSums[asset] = (assetSums[asset] || 0) + amt;
                        const rate = l.exchangeRate || 1;
                        baseSum += amt * rate;
                      });
                      const isMulti = Object.keys(assetSums).length > 1;
                      const isBalanced = isMulti ? Math.abs(baseSum) < 0.01 : Math.abs(Object.values(assetSums)[0] || 0) < 0.001;
                      return (
                        <div className="flex items-center justify-between p-5 bg-slate-50 border border-slate-200 rounded-2xl">
                          <div className="flex items-center gap-3">
                            {isBalanced ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-rose-500" />
                            )}
                            <div>
                              <div className="text-xs font-bold text-slate-900">Double-Entry Balance Audit</div>
                              <div className="text-xs text-slate-500">
                                {isMulti ? (
                                  <>Base Currency FX Imbalance: <span className="font-mono font-bold">Rp{baseSum.toLocaleString('id-ID')}</span></>
                                ) : (
                                  <>Asset Imbalance: <span className="font-mono font-bold">{(Object.values(assetSums)[0] || 0).toLocaleString('id-ID')} {Object.keys(assetSums)[0] || 'IDR'}</span></>
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={!isBalanced}
                            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition shadow-sm"
                          >
                            Post Multi-Leg Journal
                          </button>
                        </div>
                      );
                    })()}
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4.5: TRADE FINANCE WORKSPACE */}
          {activeTab === 'trade_finance' && (
            <div className="space-y-8">
              {/* Header Banner */}
              <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-md relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-mono font-medium border border-slate-700">
                      <Globe className="w-3.5 h-3.5 text-emerald-400" /> International Trade & Guarantees Engine
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-white">Trade Finance & Letters of Credit</h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Issue Commercial LCs, Standby LCs, and Performance Guarantees with ring-fenced Cash Margin Collateral holding and automated Document Drawing presentation settlement.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setTradeFormType('issue')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                        tradeFormType === 'issue'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" /> Issue LC / BG
                    </button>
                    <button
                      onClick={() => setTradeFormType('draw')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                        tradeFormType === 'draw'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <FileCheck className="w-3.5 h-3.5" /> Document Drawing
                    </button>
                    <button
                      onClick={() => setTradeFormType('release')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                        tradeFormType === 'release'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Release Facility
                    </button>
                  </div>
                </div>
              </div>

              {/* Trade Metrics Overview */}
              {(() => {
                const tradeAccountsList = (Object.values(accounts) as Account[]).filter(a => a.productId === 'trade_finance_lc');
                const totalOutstandingLc = tradeAccountsList.reduce((sum, a) => sum + Math.abs(a.balances['LC_OUTSTANDING'] || 0), 0);
                const totalCashMargin = tradeAccountsList.reduce((sum, a) => sum + (a.balances['CASH_MARGIN'] || 0), 0);
                const totalFacilityLimit = tradeAccountsList.reduce((sum, a) => sum + parseInt(a.instanceParameters['facility_limit'] || '1000000000', 10), 0);
                const availableFacility = Math.max(0, totalFacilityLimit - totalOutstandingLc);

                return (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active LC & BG Exposure</span>
                        <Briefcase className="w-4 h-4 text-blue-600" />
                      </div>
                      <p className="text-2xl font-bold font-mono text-slate-900">
                        Rp{totalOutstandingLc.toLocaleString('id-ID')}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">Off-balance bank contingent liability</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ring-Fenced Cash Margin</span>
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      </div>
                      <p className="text-2xl font-bold font-mono text-emerald-600">
                        Rp{totalCashMargin.toLocaleString('id-ID')}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">Collateral held in CASH_MARGIN address</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Available Trade Facility</span>
                        <Landmark className="w-4 h-4 text-amber-600" />
                      </div>
                      <p className="text-2xl font-bold font-mono text-slate-900">
                        Rp{availableFacility.toLocaleString('id-ID')}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">Limit capacity: Rp{totalFacilityLimit.toLocaleString('id-ID')}</p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trade Fee Revenue</span>
                        <DollarSign className="w-4 h-4 text-purple-600" />
                      </div>
                      <p className="text-2xl font-bold font-mono text-purple-600">
                        Rp{(accounts[INTERNAL_REVENUE_ACC]?.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">Issuance & commitment fee earnings</p>
                    </div>
                  </div>
                );
              })()}

              {/* Trade Execution Form */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      {tradeFormType === 'issue' && 'Issue Commercial Letter of Credit (LC) / Bank Guarantee'}
                      {tradeFormType === 'draw' && 'Process Document Presentation Drawing (Beneficiary Settlement)'}
                      {tradeFormType === 'release' && 'Release Guarantee & Unlock Ring-Fenced Cash Margin'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {tradeFormType === 'issue' && 'Creates double-entry postings for cash margin retention, bank issuance fee, and LC outstanding liability.'}
                      {tradeFormType === 'draw' && 'Settles funds from interbank vault to beneficiary and releases proportional cash margin.'}
                      {tradeFormType === 'release' && 'Cancels trade exposure and returns ring-fenced collateral to customer operating account.'}
                    </p>
                  </div>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                      onClick={() => setTradeFormType('issue')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                        tradeFormType === 'issue' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Issue Instrument
                    </button>
                    <button
                      onClick={() => setTradeFormType('draw')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                        tradeFormType === 'draw' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Document Drawing
                    </button>
                    <button
                      onClick={() => setTradeFormType('release')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                        tradeFormType === 'release' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Release Margin
                    </button>
                  </div>
                </div>

                <form onSubmit={handleTradeSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Applicant Corporate Account</label>
                      <select
                        value={tradeAccount}
                        onChange={(e) => setTradeAccount(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      >
                        {(Object.values(accounts) as Account[]).map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name} ({acc.id}) &bull; Bal: Rp{(acc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Trade Reference Number</label>
                      <input
                        type="text"
                        required
                        value={tradeRefNumber}
                        onChange={(e) => setTradeRefNumber(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        placeholder="e.g. LC-2026-INT-8839"
                      />
                    </div>
                  </div>

                  {tradeFormType === 'issue' && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Trade Instrument Type</label>
                          <select
                            value={tradeInstrumentType}
                            onChange={(e) => setTradeInstrumentType(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                          >
                            <option value="Irrevocable Commercial LC (Sight)">Irrevocable Commercial LC (Sight Payment)</option>
                            <option value="Usance Deferred Commercial LC (90 Days)">Usance Deferred Commercial LC (90 Days)</option>
                            <option value="Standby Letter of Credit (SBLC)">Standby Letter of Credit (SBLC)</option>
                            <option value="Performance Bond Bank Guarantee">Performance Bond Bank Guarantee</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Beneficiary / Overseas Counterparty</label>
                          <input
                            type="text"
                            required
                            value={tradeBeneficiary}
                            onChange={(e) => setTradeBeneficiary(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                            placeholder="e.g. Shanghai Marine Trade Ltd"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">LC Instrument Amount (Rupiah)</label>
                          <input
                            type="number"
                            required
                            min="1000000"
                            step="1000000"
                            value={tradeLcAmount}
                            onChange={(e) => setTradeLcAmount(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Cash Margin Collateral Requirement (%)</label>
                          <input
                            type="number"
                            required
                            min="0"
                            max="100"
                            step="1"
                            value={tradeMarginPct}
                            onChange={(e) => setTradeMarginPct(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Upfront Issuance Fee (%)</label>
                          <input
                            type="number"
                            required
                            min="0"
                            max="10"
                            step="0.1"
                            value={tradeFeePct}
                            onChange={(e) => setTradeFeePct(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Calculation Breakdown Preview Box */}
                      {(() => {
                        const amt = parseFloat(tradeLcAmount) || 0;
                        const mPct = parseFloat(tradeMarginPct) || 0;
                        const fPct = parseFloat(tradeFeePct) || 0;
                        const marginCalculated = Math.round(amt * (mPct / 100));
                        const feeCalculated = Math.round(amt * (fPct / 100));
                        const totalCashDeducted = marginCalculated + feeCalculated;

                        return (
                          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Calculated Multi-Leg Journal Impact</div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                              <div>
                                <span className="text-slate-500">Ring-fenced Cash Margin:</span>
                                <div className="font-mono font-bold text-emerald-600">Rp{marginCalculated.toLocaleString('id-ID')}</div>
                              </div>
                              <div>
                                <span className="text-slate-500">Bank Issuance Fee:</span>
                                <div className="font-mono font-bold text-purple-600">Rp{feeCalculated.toLocaleString('id-ID')}</div>
                              </div>
                              <div>
                                <span className="text-slate-500">Total Upfront Cash Debited:</span>
                                <div className="font-mono font-bold text-slate-900">Rp{totalCashDeducted.toLocaleString('id-ID')}</div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </>
                  )}

                  {tradeFormType === 'draw' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Beneficiary / Shipping Line</label>
                        <input
                          type="text"
                          required
                          value={tradeBeneficiary}
                          onChange={(e) => setTradeBeneficiary(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Document Presentation Drawing Amount (IDR)</label>
                        <input
                          type="number"
                          required
                          min="1000000"
                          step="1000000"
                          value={tradeDrawAmount}
                          onChange={(e) => setTradeDrawAmount(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>
                    </div>
                  )}

                  {tradeFormType === 'release' && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-amber-600" /> Facility Release Confirmation
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        Releasing this trade facility will unlock any remaining Cash Margin balance from <span className="font-mono font-bold">CASH_MARGIN</span> back into the customer's <span className="font-mono font-bold">DEFAULT</span> account and clear any outstanding off-balance liabilities.
                      </p>
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {tradeFormType === 'issue' && 'Issue Letter of Credit & Lock Margin'}
                      {tradeFormType === 'draw' && 'Process Document Drawing Settlement'}
                      {tradeFormType === 'release' && 'Release Cash Margin & Expire Facility'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Active Trade Accounts & Facilities Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Active Corporate Trade Accounts & Facilities</h3>
                    <p className="text-xs text-slate-400">Multi-address balance state across DEFAULT, CASH_MARGIN, and LC_OUTSTANDING</p>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-mono font-bold uppercase border border-slate-200">
                    Vault Ledger
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {(Object.values(accounts) as Account[]).map((acc) => {
                    const defaultBal = acc.balances['DEFAULT'] || 0;
                    const cashMargin = acc.balances['CASH_MARGIN'] || 0;
                    const lcObligation = Math.abs(acc.balances['LC_OUTSTANDING'] || 0);
                    const facilityLimit = parseInt(acc.instanceParameters['facility_limit'] || '0', 10);
                    const isTradeProduct = acc.productId === 'trade_finance_lc' || cashMargin > 0 || lcObligation > 0;

                    return (
                      <div key={acc.id} className={`p-6 transition ${isTradeProduct ? 'bg-slate-50/40' : ''}`}>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-900 text-sm">{acc.name}</h4>
                              <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                                {acc.id}
                              </span>
                              {isTradeProduct && (
                                <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-md border border-blue-200">
                                  Trade Facility
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400">
                              Product: {contracts[acc.productId]?.name || acc.productId} &bull; Status: {acc.status}
                            </p>
                          </div>

                          {/* Multi-address balances pills */}
                          <div className="grid grid-cols-3 gap-3 text-right">
                            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                              <div className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Default Cash</div>
                              <div className="text-xs font-bold font-mono text-slate-900">
                                Rp{defaultBal.toLocaleString('id-ID')}
                              </div>
                            </div>

                            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                              <div className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Cash Margin</div>
                              <div className="text-xs font-bold font-mono text-emerald-600">
                                Rp{cashMargin.toLocaleString('id-ID')}
                              </div>
                            </div>

                            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                              <div className="text-[9px] uppercase tracking-widest font-bold text-slate-400">LC Outstanding</div>
                              <div className="text-xs font-bold font-mono text-rose-600">
                                Rp{lcObligation.toLocaleString('id-ID')}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Utilization progress bar for trade accounts */}
                        {facilityLimit > 0 && (
                          <div className="mt-4 pt-4 border-t border-slate-200/60 flex items-center justify-between gap-4 text-xs">
                            <div className="flex-1 space-y-1">
                              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                                <span>Facility Limit Utilization</span>
                                <span>Rp{lcObligation.toLocaleString('id-ID')} / Rp{facilityLimit.toLocaleString('id-ID')} ({Math.round((lcObligation / facilityLimit) * 100)}%)</span>
                              </div>
                              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-slate-900 rounded-full transition-all duration-300"
                                  style={{ width: `${Math.min(100, Math.round((lcObligation / facilityLimit) * 100))}%` }}
                                ></div>
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                setTradeAccount(acc.id);
                                setTradeFormType('issue');
                              }}
                              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-800 font-bold rounded-lg transition text-[11px] flex items-center gap-1"
                            >
                              Select for LC
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SWIFT GATEWAY */}
          {activeTab === 'swift' && (
            <div className="space-y-8">
              {/* Header Overview Banner */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-800 relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-emerald-500/20 border border-emerald-500/40 rounded-full text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                        FIN OPERATIONAL (ONLINE)
                      </span>
                      <span className="px-2.5 py-0.5 bg-slate-800 border border-slate-700 rounded-full text-[10px] font-mono font-bold text-slate-300">
                        BIC: BNIAIDJAXXX
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold tracking-tight">SWIFT Interbank Telecommunication & Gateway</h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Manage cross-border Telegraphic Transfers (MT103), raw SWIFT FIN message payload creation, interbank correspondent Nostro/Vostro settlement mirrors, and real-time ISO 15022 message auditing.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-xl backdrop-blur-xs">
                    <div className="text-right pr-3 border-r border-white/10">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SWIFT Messages</div>
                      <div className="text-lg font-bold font-mono text-white">{swiftMessages.length}</div>
                    </div>
                    <div className="text-right pl-1">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Nostro Accounts</div>
                      <div className="text-lg font-bold font-mono text-emerald-400">4 Active</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Nostro Mirror Accounts Overview */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Correspondent Banks & Nostro Mirror Accounts</h3>
                    <p className="text-xs text-slate-400">Real-time interbank foreign currency positions held with international counterparties</p>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-mono font-bold uppercase border border-slate-200">
                    Nostro Accounts
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { id: NOSTRO_JPMORGAN_USD, bic: 'CHASUS33XXX', name: 'JPMorgan Chase NY', currency: 'USD', flag: '🇺🇸', assetKey: 'DEFAULT:USD', rate: 15500 },
                    { id: NOSTRO_CITIBANK_USD, bic: 'CITIUS33XXX', name: 'Citibank N.A. NY', currency: 'USD', flag: '🇺🇸', assetKey: 'DEFAULT:USD', rate: 15500 },
                    { id: NOSTRO_HSBC_EUR, bic: 'MIDLGB22XXX', name: 'HSBC Bank London', currency: 'EUR', flag: '🇪🇺', assetKey: 'DEFAULT:EUR', rate: 16800 },
                    { id: NOSTRO_DBS_SGD, bic: 'DBSSSGSGXXX', name: 'DBS Bank Singapore', currency: 'SGD', flag: '🇸🇬', assetKey: 'DEFAULT:SGD', rate: 11800 }
                  ].map((nostro) => {
                    const acc = accounts[nostro.id];
                    const balanceAmt = acc?.balances[nostro.assetKey] || 0;
                    const idrEquiv = balanceAmt * nostro.rate;
                    const symbol = nostro.currency === 'USD' ? '$' : nostro.currency === 'EUR' ? '€' : 'S$';

                    return (
                      <div key={nostro.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 relative overflow-hidden">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{nostro.flag}</span>
                            <div>
                              <div className="text-xs font-bold text-slate-900">{nostro.name}</div>
                              <div className="text-[10px] font-mono text-slate-400">{nostro.bic}</div>
                            </div>
                          </div>
                          <span className="text-[9px] font-bold font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200">
                            {nostro.currency}
                          </span>
                        </div>

                        <div>
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Nostro Balance</div>
                          <div className="text-lg font-bold font-mono text-slate-900 mt-0.5">
                            {symbol}{balanceAmt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                            &approx; Rp{idrEquiv.toLocaleString('id-ID')}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                          <span>Account ID:</span>
                          <span className="font-mono font-bold text-slate-700">{nostro.id}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SWIFT Transfer Operations Form */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Send className="w-4 h-4 text-slate-900" />
                      {swiftDirection === 'OUTWARD' ? 'Send Outward SWIFT Telegraphic Transfer (MT103)' : 'Receive Inward Foreign Remittance (MT103 Settlement)'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {swiftDirection === 'OUTWARD'
                        ? 'Debits customer account, credits correspondent Nostro mirror, charges SWIFT cable fee, and generates raw FIN MT103 payload.'
                        : 'Debits foreign Nostro mirror account and credits local customer account with real-time double-entry posting.'}
                    </p>
                  </div>

                  <div className="flex bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
                    <button
                      onClick={() => setSwiftDirection('OUTWARD')}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                        swiftDirection === 'OUTWARD' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5 text-rose-500" /> Outward MT103
                    </button>
                    <button
                      onClick={() => setSwiftDirection('INWARD')}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                        swiftDirection === 'INWARD' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500" /> Inward MT103
                    </button>
                  </div>
                </div>

                {/* OUTWARD WIRE TRANSFER FORM */}
                {swiftDirection === 'OUTWARD' && (
                  <form onSubmit={handleSendOutwardSwift} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Ordering Customer Account</label>
                        <select
                          value={outwardSenderAccount}
                          onChange={(e) => setOutwardSenderAccount(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        >
                          {(Object.values(accounts) as Account[])
                            .filter((a) => !a.isInternal)
                            .map((acc) => (
                              <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.id}) &bull; IDR Bal: Rp{(acc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Settling Nostro Correspondent Account</label>
                        <select
                          value={outwardNostro}
                          onChange={(e) => {
                            setOutwardNostro(e.target.value);
                            if (e.target.value === NOSTRO_HSBC_EUR) {
                              setOutwardCurrency('EUR');
                              setOutwardFxRate('16800');
                            } else if (e.target.value === NOSTRO_DBS_SGD) {
                              setOutwardCurrency('SGD');
                              setOutwardFxRate('11800');
                            } else {
                              setOutwardCurrency('USD');
                              setOutwardFxRate('15500');
                            }
                          }}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        >
                          <option value={NOSTRO_JPMORGAN_USD}>JPMorgan Chase NY (USD) &bull; CHASUS33XXX</option>
                          <option value={NOSTRO_CITIBANK_USD}>Citibank N.A. NY (USD) &bull; CITIUS33XXX</option>
                          <option value={NOSTRO_HSBC_EUR}>HSBC Bank London (EUR) &bull; MIDLGB22XXX</option>
                          <option value={NOSTRO_DBS_SGD}>DBS Bank Singapore (SGD) &bull; DBSSSGSGXXX</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Beneficiary Bank BIC / SWIFT</label>
                        <div className="relative">
                          <input
                            type="text"
                            required
                            placeholder="e.g. CHASUS33XXX"
                            value={outwardBeneficiaryBic}
                            onChange={(e) => setOutwardBeneficiaryBic(e.target.value.toUpperCase())}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold tracking-wider uppercase"
                          />
                        </div>
                        <div className="flex gap-1.5 mt-1.5">
                          <button
                            type="button"
                            onClick={() => { setOutwardBeneficiaryBic('CHASUS33XXX'); setOutwardNostro(NOSTRO_JPMORGAN_USD); setOutwardCurrency('USD'); setOutwardFxRate('15500'); }}
                            className="text-[9px] px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded font-mono text-slate-700"
                          >
                            JPMorgan NY
                          </button>
                          <button
                            type="button"
                            onClick={() => { setOutwardBeneficiaryBic('MIDLGB22XXX'); setOutwardNostro(NOSTRO_HSBC_EUR); setOutwardCurrency('EUR'); setOutwardFxRate('16800'); }}
                            className="text-[9px] px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded font-mono text-slate-700"
                          >
                            HSBC Lon
                          </button>
                          <button
                            type="button"
                            onClick={() => { setOutwardBeneficiaryBic('DBSSSGSGXXX'); setOutwardNostro(NOSTRO_DBS_SGD); setOutwardCurrency('SGD'); setOutwardFxRate('11800'); }}
                            className="text-[9px] px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded font-mono text-slate-700"
                          >
                            DBS Sing
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Beneficiary Name (Field 59)</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Acme Industrial Machinery LLC"
                          value={outwardBeneficiaryName}
                          onChange={(e) => setOutwardBeneficiaryName(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Beneficiary Account / IBAN (Field 59)</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. US89371029381029"
                          value={outwardBeneficiaryAccount}
                          onChange={(e) => setOutwardBeneficiaryAccount(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Currency</label>
                          <select
                            value={outwardCurrency}
                            onChange={(e) => setOutwardCurrency(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono"
                          >
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                            <option value="SGD">SGD (S$)</option>
                            <option value="GBP">GBP (£)</option>
                            <option value="JPY">JPY (¥)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">FX Rate (IDR)</label>
                          <input
                            type="number"
                            required
                            placeholder="15500"
                            value={outwardFxRate}
                            onChange={(e) => setOutwardFxRate(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Transfer Amount ({outwardCurrency})</label>
                        <input
                          type="number"
                          required
                          min="1"
                          step="any"
                          value={outwardAmount}
                          onChange={(e) => setOutwardAmount(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Charge Bearer (Field 71A)</label>
                        <select
                          value={outwardChargeBearer}
                          onChange={(e) => setOutwardChargeBearer(e.target.value as any)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono"
                        >
                          <option value="SHA">SHA (Shared - Sender pays local, Beneficiary pays foreign)</option>
                          <option value="OUR">OUR (Ordering Customer pays all charges)</option>
                          <option value="BEN">BEN (Beneficiary pays all deducted charges)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">SWIFT Cable Fee (IDR)</label>
                        <input
                          type="number"
                          required
                          value={outwardCableFee}
                          onChange={(e) => setOutwardCableFee(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Remittance Information (Field 70)</label>
                      <input
                        type="text"
                        placeholder="e.g. Invoice #INV-2026-8819 Industrial Valve Settlement"
                        value={outwardRemittanceInfo}
                        onChange={(e) => setOutwardRemittanceInfo(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                      <div className="text-xs text-slate-500">
                        Total Debited Equivalent: <span className="font-mono font-bold text-slate-900">
                          Rp{((parseFloat(outwardAmount) || 0) * (parseFloat(outwardFxRate) || 1) + (parseFloat(outwardCableFee) || 0)).toLocaleString('id-ID')}
                        </span>
                      </div>
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-2"
                      >
                        <Send className="w-4 h-4 text-emerald-400" />
                        Dispatch SWIFT MT103 Wire
                      </button>
                    </div>
                  </form>
                )}

                {/* INWARD REMITTANCE FORM */}
                {swiftDirection === 'INWARD' && (
                  <form onSubmit={handleReceiveInwardSwift} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Sender Foreign Bank BIC</label>
                        <input
                          type="text"
                          required
                          value={inwardSenderBic}
                          onChange={(e) => setInwardSenderBic(e.target.value.toUpperCase())}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold uppercase"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Sender Entity Name</label>
                        <input
                          type="text"
                          required
                          value={inwardSenderName}
                          onChange={(e) => setInwardSenderName(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Beneficiary Local Account</label>
                        <select
                          value={inwardBeneficiaryAccount}
                          onChange={(e) => setInwardBeneficiaryAccount(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        >
                          {(Object.values(accounts) as Account[])
                            .filter((a) => !a.isInternal)
                            .map((acc) => (
                              <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.id})
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nostro Settlement Mirror</label>
                        <select
                          value={inwardNostro}
                          onChange={(e) => setInwardNostro(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        >
                          <option value={NOSTRO_HSBC_EUR}>HSBC London (EUR)</option>
                          <option value={NOSTRO_JPMORGAN_USD}>JPMorgan Chase NY (USD)</option>
                          <option value={NOSTRO_CITIBANK_USD}>Citibank NY (USD)</option>
                          <option value={NOSTRO_DBS_SGD}>DBS Singapore (SGD)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Currency</label>
                        <select
                          value={inwardCurrency}
                          onChange={(e) => setInwardCurrency(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono"
                        >
                          <option value="EUR">EUR (€)</option>
                          <option value="USD">USD ($)</option>
                          <option value="SGD">SGD (S$)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Remittance Amount</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={inwardAmount}
                          onChange={(e) => setInwardAmount(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">FX Rate (IDR)</label>
                        <input
                          type="number"
                          required
                          value={inwardFxRate}
                          onChange={(e) => setInwardFxRate(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Remittance Info</label>
                      <input
                        type="text"
                        value={inwardRemittanceInfo}
                        onChange={(e) => setInwardRemittanceInfo(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      />
                    </div>

                    <div className="pt-2 flex justify-end border-t border-slate-100">
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-2"
                      >
                        <Inbox className="w-4 h-4" />
                        Process Inward SWIFT Settlement
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* SWIFT FIN Messages Log & Payload Inspector Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">SWIFT Message Log & FIN Payload Inspector</h3>
                    <p className="text-xs text-slate-400">All outbound and inbound SWIFT MT messages with raw FIN payloads and double-entry postings</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="relative w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="Search BIC, ID, or Entity..."
                        value={swiftSearchQuery}
                        onChange={(e) => setSwiftSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {swiftMessages
                    .filter((msg) => {
                      if (!swiftSearchQuery) return true;
                      const q = swiftSearchQuery.toLowerCase();
                      return (
                        msg.id.toLowerCase().includes(q) ||
                        msg.senderBic.toLowerCase().includes(q) ||
                        msg.receiverBic.toLowerCase().includes(q) ||
                        msg.senderName.toLowerCase().includes(q) ||
                        msg.beneficiaryName.toLowerCase().includes(q) ||
                        msg.currency.toLowerCase().includes(q)
                      );
                    })
                    .map((msg) => {
                      const isOutward = msg.direction === 'OUTWARD';
                      const symbol = msg.currency === 'USD' ? '$' : msg.currency === 'EUR' ? '€' : msg.currency === 'GBP' ? '£' : 'S$';

                      return (
                        <div key={msg.id} className="p-5 hover:bg-slate-50/60 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-start gap-3.5">
                            <div className={`p-2.5 rounded-xl border flex-shrink-0 ${
                              isOutward ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                            }`}>
                              {isOutward ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-xs font-bold text-slate-900">{msg.id}</span>
                                <span className="px-2 py-0.5 bg-slate-900 text-white rounded text-[9px] font-mono font-bold">{msg.messageType}</span>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono border ${
                                  isOutward ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}>
                                  {msg.direction}
                                </span>
                                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[9px] font-bold font-mono">
                                  {msg.status}
                                </span>
                              </div>

                              <div className="text-xs text-slate-700">
                                <span className="font-bold">{msg.senderName}</span>
                                <span className="text-slate-400 font-mono text-[10px] ml-1">({msg.senderBic})</span>
                                <span className="mx-2 text-slate-300">&rarr;</span>
                                <span className="font-bold">{msg.beneficiaryName}</span>
                                <span className="text-slate-400 font-mono text-[10px] ml-1">({msg.beneficiaryBic})</span>
                              </div>

                              {msg.remittanceInfo && (
                                <p className="text-[11px] text-slate-500 italic font-mono">&ldquo;{msg.remittanceInfo}&rdquo;</p>
                              )}

                              <div className="text-[10px] font-mono text-slate-400 pt-0.5">
                                Timestamp: {msg.timestamp} {msg.postingId && `\u2022 Linked Ledger Posting: ${msg.postingId}`}
                              </div>
                            </div>
                          </div>

                          <div className="flex md:flex-col items-center md:items-end justify-between gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                            <div className="text-right">
                              <div className="text-sm font-bold font-mono text-slate-900">
                                {symbol}{msg.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {msg.currency}
                              </div>
                              {msg.cableFee > 0 && (
                                <div className="text-[10px] font-mono text-slate-400">Cable Fee: Rp{msg.cableFee.toLocaleString('id-ID')}</div>
                              )}
                            </div>

                            <button
                              onClick={() => setSelectedSwiftMsg(msg)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                            >
                              <FileText className="w-3.5 h-3.5" /> View FIN Payload
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* SWIFT FIN Message Inspector Modal */}
              {selectedSwiftMsg && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-slate-900 text-white rounded-2xl max-w-2xl w-full border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                    <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                          <Globe className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-white">SWIFT FIN Message Inspector</h3>
                          <p className="text-xs text-slate-400 font-mono">{selectedSwiftMsg.id} &bull; {selectedSwiftMsg.messageType} {selectedSwiftMsg.direction}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedSwiftMsg(null)}
                        className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                      <div className="grid grid-cols-2 gap-4 text-xs font-mono bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <div>
                          <div className="text-slate-500 text-[10px] uppercase">Sender BIC (Field 50)</div>
                          <div className="text-slate-200 font-bold">{selectedSwiftMsg.senderBic}</div>
                          <div className="text-slate-400 text-[11px] truncate">{selectedSwiftMsg.senderName}</div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[10px] uppercase">Receiver BIC (Field 57)</div>
                          <div className="text-slate-200 font-bold">{selectedSwiftMsg.receiverBic}</div>
                          <div className="text-slate-400 text-[11px] truncate">{selectedSwiftMsg.beneficiaryName}</div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[10px] uppercase">Value Date & Amount (Field 32A)</div>
                          <div className="text-emerald-400 font-bold">{selectedSwiftMsg.currency} {selectedSwiftMsg.amount.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[10px] uppercase">Charges (Field 71A)</div>
                          <div className="text-slate-200 font-bold">{selectedSwiftMsg.chargeBearer}</div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Raw ISO 15022 FIN Payload</span>
                          <button
                            onClick={() => handleCopySwiftPayload(selectedSwiftMsg.rawPayload, selectedSwiftMsg.id)}
                            className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-mono transition flex items-center gap-1"
                          >
                            {copiedSwiftId === selectedSwiftMsg.id ? (
                              <span className="text-emerald-400 flex items-center gap-1"><Check className="w-3 h-3" /> Copied!</span>
                            ) : (
                              <span className="flex items-center gap-1"><Copy className="w-3 h-3" /> Copy Payload</span>
                            )}
                          </button>
                        </div>
                        <pre className="p-4 bg-slate-950 text-emerald-400 rounded-xl font-mono text-xs border border-slate-800 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                          {selectedSwiftMsg.rawPayload}
                        </pre>
                      </div>

                      {selectedSwiftMsg.postingId && (
                        <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 text-xs text-slate-300 flex items-center justify-between">
                          <span>Linked Double-Entry Posting: <strong className="font-mono text-white">{selectedSwiftMsg.postingId}</strong></span>
                          <button
                            onClick={() => {
                              setSelectedSwiftMsg(null);
                              setActiveTab('ledger');
                            }}
                            className="text-[11px] font-bold text-emerald-400 hover:underline flex items-center gap-1"
                          >
                            View in Ledger &rarr;
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: LEDGER LOGS */}

          {activeTab === 'ledger' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">General Journal Ledger (Audit Trail)</h3>
                    <p className="text-xs text-slate-400">Complete Historical Double-Entry Transaction Ledger</p>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-mono font-bold uppercase border border-slate-200">
                    Immutable Log
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {postings.slice().reverse().map((post, idx) => (
                    <div key={idx} className="p-6 hover:bg-slate-50/50 transition space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{post.description}</p>
                          <div className="text-[10px] text-slate-400 font-mono mt-1">
                            Instruction ID: {post.id} &bull; Timestamp: {post.timestamp}
                          </div>
                        </div>
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">
                          COMMITTED
                        </span>
                      </div>

                      {/* Display legs breakdown table style */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-2">
                        <div className="grid grid-cols-4 text-[9px] uppercase tracking-widest font-bold text-slate-400 pb-2 border-b border-slate-200">
                          <span>Account Target</span>
                          <span>Address</span>
                          <span className="text-right">Debit (-)</span>
                          <span className="text-right">Credit (+)</span>
                        </div>
                        {post.legs.map((leg, legIdx) => (
                          <div key={legIdx} className="grid grid-cols-4 text-xs font-mono text-slate-800">
                            <span className="truncate pr-2 font-sans font-bold text-slate-900">
                              {accounts[leg.accountId]?.name || leg.accountId}
                            </span>
                            <span className="text-slate-400 text-[10px]">{leg.address}</span>
                            <span className="text-right text-rose-600 font-bold">
                              {leg.amount < 0 ? `Rp${Math.abs(leg.amount).toLocaleString('id-ID')}` : '-'}
                            </span>
                            <span className="text-right text-emerald-600 font-bold">
                              {leg.amount > 0 ? `Rp${leg.amount.toLocaleString('id-ID')}` : '-'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: AI COMPILER */}
          {activeTab === 'ai_compiler' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Prompt form */}
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm p-6 md:p-8 space-y-5">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-5 h-5 text-slate-900" />
                    <h3 className="font-bold text-slate-900">AI Smart Contract Co-Pilot Compiler</h3>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Use Gemini 2.5 Flash to dynamically design and assemble custom banking smart contracts. Input specifications for savings, loan, credit line, or revenue-sharing products below.
                  </p>

                  <form onSubmit={handleCompileAIContract} className="space-y-5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Financial Product Specification Instructions</label>
                      <textarea
                        rows={5}
                        required
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 leading-relaxed"
                        placeholder="e.g., Design a high-yield term deposit with quarterly interest payout..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isCompiling}
                      className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
                    >
                      {isCompiling ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" /> Compiling AI Code...
                        </>
                      ) : (
                        <>
                          <Cpu className="w-4 h-4" /> Compile Smart Contract Bytecode
                        </>
                      )}
                    </button>
                  </form>

                  {aiError && (
                    <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2.5">
                      <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <p>{aiError}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Generated Code Display & Deploy */}
              <div className="space-y-6">
                {generatedContract ? (
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                    <div className="border-b border-slate-100 bg-white px-6 py-5 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">Compilation Succeeded!</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Product: {generatedContract.name}</p>
                      </div>

                      <button
                        onClick={handleDeployAIContract}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow-sm"
                      >
                        Deploy to Core Catalog
                      </button>
                    </div>

                    <div className="p-6 space-y-5">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">AI Description Details</span>
                        <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">{generatedContract.description}</p>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Compiled Parameters</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {generatedContract.parameters?.map((p: any, idx: number) => (
                            <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-mono text-slate-900 font-bold">{p.name}</span>
                                <span className="text-[9px] bg-white text-slate-600 px-1.5 py-0.5 rounded font-mono font-bold border border-slate-200">{p.type}</span>
                              </div>
                              <p className="font-semibold text-slate-800">Default: <span className="font-mono">{p.defaultValue}</span></p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{p.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Compiled Source Code</span>
                        <div className="p-5 bg-slate-900 text-slate-300 font-mono text-xs overflow-x-auto max-h-80 rounded-xl">
                          <pre className="leading-relaxed">{generatedContract.code?.trim()}</pre>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 h-full flex flex-col items-center justify-center">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 stroke-1 text-slate-500 animate-pulse" />
                    <p className="text-sm font-bold text-white">Smart Contract Co-Pilot</p>
                    <p className="text-xs text-slate-400 mt-2 max-w-sm leading-relaxed">
                      Use the left panel to design custom financial products, and AI will automatically build the smart contract logic.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: CUSTOMER 360 (CIF) */}
          {activeTab === 'cif' && (
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                      <Users className="w-5 h-5 text-slate-900" />
                      Customer 360 Information File (CIF)
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">Single-view customer relationship profile, KYC compliance score, and account aggregation</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowAddCifModal(true)}
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs"
                    >
                      <Plus className="w-4 h-4 text-emerald-400" /> New Customer Profile
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-bold uppercase">Select CIF:</span>
                      <select
                        value={selectedAccount || 'ACC-SAVINGS-001'}
                        onChange={(e) => setSelectedAccount(e.target.value)}
                        className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                      >
                        {(Object.values(accounts) as Account[])
                          .filter((a) => !a.isInternal)
                          .map((acc) => (
                            <option key={acc.id} value={acc.id}>
                              {acc.name} ({acc.id})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* New CIF Modal */}
                {showAddCifModal && (
                  <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                          <UserPlus className="w-4 h-4 text-emerald-600" /> Create New CIF Customer Profile
                        </h4>
                        <button onClick={() => setShowAddCifModal(false)} className="text-slate-400 hover:text-slate-600">
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>

                      <form onSubmit={handleCreateCifSubmit} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Customer Full Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Dewi Lestari"
                            value={newCifName}
                            onChange={(e) => setNewCifName(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Initial Savings Deposit (IDR)</label>
                          <input
                            type="number"
                            placeholder="e.g. 5000000"
                            value={newCifInitialDeposit}
                            onChange={(e) => setNewCifInitialDeposit(e.target.value)}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                          />
                        </div>

                        <div className="pt-2 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddCifModal(false)}
                            className="px-4 py-2 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 transition"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                          >
                            Create Customer File
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* CIF Overview Metrics */}
                {(() => {
                  const currentAcc = accounts[selectedAccount || 'ACC-SAVINGS-001'] || Object.values(accounts)[0];
                  if (!currentAcc) return null;

                  return (
                    <div className="mt-6 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Customer Name</div>
                          <div className="text-sm font-bold text-slate-900 mt-1">{currentAcc.name}</div>
                          <div className="text-[10px] font-mono text-slate-400">CIF-ID: {currentAcc.id.replace('ACC-', 'CIF-')}</div>
                        </div>

                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">KYC Compliance</div>
                          <div className="text-sm font-bold text-emerald-600 mt-1 flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4" /> VERIFIED (Level 3)
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">Biometric & NIK Validated</div>
                        </div>

                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Credit Risk Rating</div>
                          <div className="text-sm font-bold text-blue-600 mt-1">AAA (Low Risk)</div>
                          <div className="text-[10px] font-mono text-slate-400">DSR Ratio: 22%</div>
                        </div>

                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Position Balance</div>
                          <div className="text-sm font-bold font-mono text-slate-900 mt-1">
                            Rp{(currentAcc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">Status: {currentAcc.status}</div>
                        </div>
                      </div>

                      {/* Quick Action Toggle Account Status */}
                      <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                        <div>
                          <span className="font-bold text-slate-900">Account Governance Control</span>
                          <p className="text-slate-500 text-[11px] mt-0.5">Freeze or activate this customer's transaction capabilities in real time.</p>
                        </div>
                        <button
                          onClick={() => handleToggleAccountStatus(currentAcc.id, currentAcc.status)}
                          className={`px-4 py-2 font-bold text-xs rounded-xl transition ${
                            currentAcc.status === 'ACTIVE'
                              ? 'bg-rose-600 hover:bg-rose-700 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          {currentAcc.status === 'ACTIVE' ? 'Freeze Account' : 'Reactivate Account'}
                        </button>
                      </div>

                      {/* Associated Accounts & Sub-balances */}
                      <div>
                        <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Associated Deposit & Credit Vault Accounts</h4>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                          <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-200">
                            <div>
                              <span className="font-bold text-slate-900">{currentAcc.id}</span>
                              <span className="text-slate-400 ml-2">({contracts[currentAcc.productId]?.name || currentAcc.productId})</span>
                            </div>
                            <span className="font-mono font-bold text-slate-900">
                              Rp{(currentAcc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-1 font-mono">
                            <div>
                              <span className="text-slate-400 text-[10px] uppercase block">Default Balance</span>
                              <span className="font-bold text-slate-800">Rp{(currentAcc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 text-[10px] uppercase block">Accrued Payable</span>
                              <span className="font-bold text-emerald-600">Rp{(currentAcc.balances['ACCRUED_INTEREST_PAYABLE'] || 0).toLocaleString('id-ID')}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 text-[10px] uppercase block">Accrued Receivable</span>
                              <span className="font-bold text-amber-600">Rp{(currentAcc.balances['ACCRUED_INTEREST_RECEIVABLE'] || 0).toLocaleString('id-ID')}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 text-[10px] uppercase block">Cash Margin</span>
                              <span className="font-bold text-blue-600">Rp{(currentAcc.balances['CASH_MARGIN'] || 0).toLocaleString('id-ID')}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB: LOAN ORIGINATION */}
          {activeTab === 'loans' && (
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="border-b border-slate-100 pb-5 mb-6">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Landmark className="w-5 h-5 text-slate-900" />
                    Loan Origination & Credit Assessment Engine
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Underwrite working capital, commercial mortgages, and personal credit lines with automatic interest schedule calculations</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Originate Loan Form */}
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-900 tracking-wider flex items-center gap-2">
                      <Plus className="w-4 h-4 text-emerald-600" /> Originate New Loan
                    </h4>

                    <form onSubmit={handleOriginateLoanSubmit} className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Borrower Account</label>
                        <select
                          value={loanCustomerAccount}
                          onChange={(e) => setLoanCustomerAccount(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-medium text-slate-900"
                        >
                          {(Object.values(accounts) as Account[])
                            .filter((a) => !a.isInternal)
                            .map((acc) => (
                              <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.id})
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Principal Loan Amount (IDR)</label>
                        <input
                          type="number"
                          required
                          value={loanPrincipal}
                          onChange={(e) => setLoanPrincipal(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Interest Rate (% p.a.)</label>
                          <input
                            type="number"
                            step="0.1"
                            required
                            value={loanRatePct}
                            onChange={(e) => setLoanRatePct(e.target.value)}
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tenure (Months)</label>
                          <input
                            type="number"
                            required
                            value={loanTenureMonths}
                            onChange={(e) => setLoanTenureMonths(e.target.value)}
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition shadow-xs mt-2"
                      >
                        Approve & Disburse Loan
                      </button>
                    </form>
                  </div>

                  {/* Active Loan Portfolio */}
                  <div className="lg:col-span-2 space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Active Loan Portfolio</h4>
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
                      {(Object.values(accounts) as Account[])
                        .filter((a) => a.productId.includes('loan') || a.id.includes('LOAN') || a.balances['DEFAULT'] < 0)
                        .map((acc) => (
                          <div key={acc.id} className="p-4 bg-white flex items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-slate-900">{acc.name}</span>
                                <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded border">{acc.id}</span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Accrued Interest: Rp{(acc.balances['ACCRUED_INTEREST_RECEIVABLE'] || 0).toLocaleString('id-ID')} &bull; Rate: {acc.instanceParameters['interest_rate'] || '12'}% p.a.
                              </p>
                            </div>
                            <div className="text-right font-mono">
                              <div className="text-sm font-bold text-amber-700">
                                Rp{Math.abs(acc.balances['DEFAULT'] || 0).toLocaleString('id-ID')}
                              </div>
                              <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded border border-amber-200">ACTIVE PRINCIPAL</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TREASURY & FX MARKET */}
          {activeTab === 'treasury' && (
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                    Treasury Operations & Foreign Exchange Spot Market
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Live interbank exchange rates, Nostro liquidity management, and foreign reserve balance sheets</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { pair: 'USD / IDR', buy: '15,480', sell: '15,520', change: '+0.15%', flag: '🇺🇸' },
                    { pair: 'EUR / IDR', buy: '16,780', sell: '16,820', change: '+0.22%', flag: '🇪🇺' },
                    { pair: 'SGD / IDR', buy: '11,780', sell: '11,820', change: '-0.08%', flag: '🇸🇬' },
                    { pair: 'GBP / IDR', buy: '19,850', sell: '19,920', change: '+0.31%', flag: '🇬🇧' },
                  ].map((rate, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-900">
                        <span className="flex items-center gap-1.5"><span>{rate.flag}</span> {rate.pair}</span>
                        <span className={`text-[10px] font-mono font-bold ${rate.change.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {rate.change}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block">Buy (Bid)</span>
                          <span className="font-bold text-slate-800">Rp{rate.buy}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block">Sell (Offer)</span>
                          <span className="font-bold text-slate-800">Rp{rate.sell}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* FX Spot Deal Execution Form */}
                <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                  <h4 className="text-xs font-bold uppercase text-slate-900 tracking-wider flex items-center gap-2">
                    <Globe className="w-4 h-4 text-blue-600" /> Execute Interbank FX Spot Deal
                  </h4>

                  <form onSubmit={handleExecuteFxTradeSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Currency Pair</label>
                      <select
                        value={fxPair}
                        onChange={(e) => setFxPair(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
                      >
                        <option value="USD/IDR">USD / IDR (Rate: 15,500)</option>
                        <option value="EUR/IDR">EUR / IDR (Rate: 16,800)</option>
                        <option value="SGD/IDR">SGD / IDR (Rate: 11,800)</option>
                        <option value="GBP/IDR">GBP / IDR (Rate: 19,900)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Deal Action</label>
                      <select
                        value={fxAction}
                        onChange={(e) => setFxAction(e.target.value as any)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
                      >
                        <option value="BUY">BUY Foreign Currency</option>
                        <option value="SELL">SELL Foreign Currency</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Foreign Amount</label>
                      <input
                        type="number"
                        required
                        value={fxAmount}
                        onChange={(e) => setFxAmount(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Settlement Account</label>
                      <select
                        value={fxTargetAccount}
                        onChange={(e) => setFxTargetAccount(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
                      >
                        {(Object.values(accounts) as Account[])
                          .filter((a) => !a.isInternal)
                          .map((acc) => (
                            <option key={acc.id} value={acc.id}>
                              {acc.name} ({acc.id})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition shadow-xs"
                      >
                        Execute Deal
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB: AML & COMPLIANCE */}
          {activeTab === 'compliance' && (
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-rose-600" />
                      Anti-Money Laundering (AML) & Suspicious Activity Audit
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">Real-time PEP screening, high-value transaction monitoring, and OFAC sanction checks</p>
                  </div>
                  <span className="bg-rose-100 text-rose-800 font-bold text-xs px-3 py-1 rounded-full border border-rose-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-rose-600 rounded-full animate-pulse"></span>
                    {complianceAlerts.filter((a) => a.status === 'PENDING').length} Alerts Pending
                  </span>
                </div>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {complianceAlerts.map((sar) => (
                    <div key={sar.id} className="p-4 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900">{sar.id}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">{sar.risk}</span>
                          <span className="text-[10px] font-mono text-slate-400">{sar.time}</span>
                          {sar.status !== 'PENDING' && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              sar.status === 'CLEARED'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-slate-900 text-white'
                            }`}>
                              STATUS: {sar.status}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-700 font-medium">{sar.type} &bull; Account: <span className="font-mono">{sar.acc}</span></div>
                        <p className="text-[11px] text-slate-500 font-mono italic">{sar.flag}</p>
                      </div>

                      <div className="text-right space-y-2">
                        <div className="text-sm font-bold font-mono text-slate-900">{sar.amt}</div>
                        {sar.status === 'PENDING' ? (
                          <div className="flex items-center gap-1.5 justify-end">
                            <button
                              onClick={() => handleComplianceAction(sar.id, 'CLEARED')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition"
                            >
                              Clear Case
                            </button>
                            <button
                              onClick={() => handleComplianceAction(sar.id, 'FROZEN')}
                              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-lg transition"
                            >
                              Freeze Account
                            </button>
                            <button
                              onClick={() => handleComplianceAction(sar.id, 'REPORTED')}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold rounded-lg transition"
                            >
                              Report PPATK
                            </button>
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-400 font-bold">Case Resolved</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: BRANCH TELLER DESK */}
          {activeTab === 'teller' && (
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-slate-900" />
                    Branch Teller Terminal & OTC Cash Desk
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Process over-the-counter physical cash deposits, withdrawals, and teller drawer balance reconciliation</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Teller Deposit Form */}
                  <form onSubmit={handleTellerDepositSubmit} className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-700 tracking-wider flex items-center gap-2">
                      <Plus className="w-4 h-4 text-emerald-600" /> OTC Physical Cash Deposit
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Account</label>
                        <select
                          value={tellerDepositAccount}
                          onChange={(e) => setTellerDepositAccount(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                        >
                          {(Object.values(accounts) as Account[])
                            .filter((a) => !a.isInternal)
                            .map((acc) => (
                              <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.id})
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Deposit Amount (IDR)</label>
                        <input
                          type="number"
                          required
                          value={tellerDepositAmount}
                          onChange={(e) => setTellerDepositAmount(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
                      >
                        Submit Over-The-Counter Deposit
                      </button>
                    </div>
                  </form>

                  {/* Teller Withdrawal Form */}
                  <form onSubmit={handleTellerWithdrawSubmit} className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-700 tracking-wider flex items-center gap-2">
                      <Coins className="w-4 h-4 text-rose-600" /> OTC Physical Cash Withdrawal
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Source Account</label>
                        <select
                          value={tellerWithdrawAccount}
                          onChange={(e) => setTellerWithdrawAccount(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                        >
                          {(Object.values(accounts) as Account[])
                            .filter((a) => !a.isInternal)
                            .map((acc) => (
                              <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.id})
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Withdrawal Amount (IDR)</label>
                        <input
                          type="number"
                          required
                          value={tellerWithdrawAmount}
                          onChange={(e) => setTellerWithdrawAmount(e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                      >
                        Submit Over-The-Counter Withdrawal
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB: INTEREST RATE MANAGEMENT */}
          {activeTab === 'rates' && (
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Percent className="w-5 h-5 text-slate-900" />
                    Interest Rate Policy & Yield Curve Control
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Configure benchmark policy rates, savings interest tiers, and loan spread margins</p>
                </div>

                <form onSubmit={handleUpdateRatePolicySubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Central Bank BI Rate (% p.a.)</span>
                      <input
                        type="number"
                        step="0.05"
                        value={policyBiRate}
                        onChange={(e) => setPolicyBiRate(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-lg font-bold font-mono text-slate-900"
                      />
                      <p className="text-[11px] text-slate-500">Benchmark reference rate for interbank lending.</p>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Savings Deposit Yield (% p.a.)</span>
                      <input
                        type="number"
                        step="0.05"
                        value={policySavingsRate}
                        onChange={(e) => setPolicySavingsRate(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-lg font-bold font-mono text-emerald-600"
                      />
                      <p className="text-[11px] text-slate-500">Tiered interest calculated daily, posted monthly.</p>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Commercial Loan Spread (% p.a.)</span>
                      <input
                        type="number"
                        step="0.05"
                        value={policyLoanRate}
                        onChange={(e) => setPolicyLoanRate(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-lg font-bold font-mono text-amber-600"
                      />
                      <p className="text-[11px] text-slate-500">Effective annual lending rate on active principal.</p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition shadow-xs"
                  >
                    Save & Propagate Interest Policy
                  </button>
                </form>

                {/* Interactive Savings Yield Tier Matrix & Bar Chart */}
                {(() => {
                  const baseSavingsYield = parseFloat(policySavingsRate) || 6.0;
                  const tierData = [
                    { id: 't1', tier: 'Basic Saver', range: '< Rp 10 Juta', minBal: 0, maxBal: 10000000, rate: Number((baseSavingsYield).toFixed(2)), bonus: 'Base Rate', color: '#64748b' },
                    { id: 't2', tier: 'Silver Saver', range: 'Rp 10M - 50M', minBal: 10000000, maxBal: 50000000, rate: Number((baseSavingsYield + 0.75).toFixed(2)), bonus: '+0.75%', color: '#3b82f6' },
                    { id: 't3', tier: 'Gold Premier', range: 'Rp 50M - 250M', minBal: 50000000, maxBal: 250000000, rate: Number((baseSavingsYield + 1.50).toFixed(2)), bonus: '+1.50%', color: '#eab308' },
                    { id: 't4', tier: 'Platinum Wealth', range: 'Rp 250M - 1B', minBal: 250000000, maxBal: 1000000000, rate: Number((baseSavingsYield + 2.50).toFixed(2)), bonus: '+2.50%', color: '#a855f7' },
                    { id: 't5', tier: 'Private Banking', range: '> Rp 1 Milyar', minBal: 1000000000, maxBal: 10000000000, rate: Number((baseSavingsYield + 3.50).toFixed(2)), bonus: '+3.50%', color: '#10b981' },
                  ];

                  const currentMatchedTier = tierData.find((t) => simulatedSavingsBalance >= t.minBal && (simulatedSavingsBalance < t.maxBal || t.maxBal >= 1000000000)) || tierData[0];
                  const annualReturn = (simulatedSavingsBalance * currentMatchedTier.rate) / 100;
                  const monthlyReturn = annualReturn / 12;

                  return (
                    <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md space-y-6 mt-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-emerald-400" />
                            <h4 className="font-bold text-white text-base">Tiered Savings Interest Yield Matrix</h4>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">Visualisasi interaktif perhitungan suku bunga tabungan berdasarkan ambang saldo (balance thresholds)</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400">Base Yield:</span>
                          <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 font-mono font-bold text-xs rounded-lg border border-emerald-500/30">
                            {baseSavingsYield.toFixed(2)}% p.a.
                          </span>
                        </div>
                      </div>

                      {/* Interactive Balance Slider & Simulator Box */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 space-y-4 bg-slate-800/60 border border-slate-700/60 rounded-xl p-4">
                          <h5 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
                            <Calculator className="w-4 h-4 text-emerald-400" /> Simulator Ambang Saldo
                          </h5>

                          <div className="space-y-2">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-400">Simulasi Saldo Rekening:</span>
                              <span className="font-mono font-bold text-emerald-400">{formatMoney(simulatedSavingsBalance)}</span>
                            </div>
                            <input
                              type="range"
                              min="1000000"
                              max="1500000000"
                              step="5000000"
                              value={simulatedSavingsBalance}
                              onChange={(e) => setSimulatedSavingsBalance(Number(e.target.value))}
                              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-700 rounded-lg"
                            />
                            <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                              <span>Rp 1 Juta</span>
                              <span>Rp 500M</span>
                              <span>Rp 1.5 Milyar</span>
                            </div>
                          </div>

                          <div className="p-3.5 bg-slate-900 border border-slate-700 rounded-xl space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-400">Tier Teridentifikasi:</span>
                              <span className="font-bold px-2 py-0.5 rounded text-[11px]" style={{ backgroundColor: `${currentMatchedTier.color}25`, color: currentMatchedTier.color, border: `1px solid ${currentMatchedTier.color}50` }}>
                                {currentMatchedTier.tier} ({currentMatchedTier.bonus})
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-800">
                              <span className="text-slate-400">Suku Bunga Efektif:</span>
                              <span className="font-mono font-bold text-emerald-400 text-sm">{currentMatchedTier.rate}% p.a.</span>
                            </div>
                            <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-800">
                              <span className="text-slate-400">Proyeksi Bunga Bulanan:</span>
                              <span className="font-mono font-bold text-amber-300">{formatMoney(monthlyReturn)}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-800">
                              <span className="text-slate-400">Proyeksi Bunga Tahunan:</span>
                              <span className="font-mono font-bold text-blue-300">{formatMoney(annualReturn)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Recharts Bar Chart */}
                        <div className="lg:col-span-2 bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 flex flex-col justify-between space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-200">Grafik Suku Bunga Berjenjang (% Yield p.a. Per Tier)</span>
                            <span className="text-[10px] text-slate-400 font-mono">*Bar berwarna menyala menandakan Tier Saldo Anda</span>
                          </div>

                          <div className="h-56 w-full pt-2">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={tierData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                                <XAxis dataKey="tier" stroke="#94a3b8" fontSize={10} tickLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 'dataMax + 2']} unit="%" tickLine={false} />
                                <Tooltip
                                  content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                      const data = payload[0].payload;
                                      return (
                                        <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs space-y-1">
                                          <p className="font-bold text-white">{data.tier}</p>
                                          <p className="text-slate-400 text-[10px]">Ambang Saldo: <strong className="text-slate-200">{data.range}</strong></p>
                                          <p className="text-emerald-400 font-mono font-bold">Yield: {data.rate}% p.a.</p>
                                          <p className="text-blue-300 text-[10px]">Bonus: {data.bonus}</p>
                                        </div>
                                      );
                                    }
                                    return null;
                                  }}
                                />
                                <Bar dataKey="rate" radius={[8, 8, 0, 0]}>
                                  {tierData.map((entry) => {
                                    const isCurrent = entry.tier === currentMatchedTier.tier;
                                    return (
                                      <Cell
                                        key={entry.id}
                                        fill={isCurrent ? entry.color : '#475569'}
                                        opacity={isCurrent ? 1 : 0.65}
                                        stroke={isCurrent ? '#ffffff' : 'none'}
                                        strokeWidth={isCurrent ? 2 : 0}
                                      />
                                    );
                                  })}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>

                          {/* Legend Tiers */}
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-800">
                            {tierData.map((t) => {
                              const isSelected = t.tier === currentMatchedTier.tier;
                              return (
                                <div
                                  key={t.id}
                                  onClick={() => setSimulatedSavingsBalance(t.minBal + 1000000)}
                                  className={`p-2 rounded-lg cursor-pointer border transition text-center ${
                                    isSelected
                                      ? 'bg-slate-800 border-white/60 text-white shadow-xs'
                                      : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  <div className="text-[10px] font-bold truncate">{t.tier}</div>
                                  <div className="text-xs font-mono font-bold text-emerald-400 mt-0.5">{t.rate}%</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB: REAL-TIME STREAMING ENGINE */}
          {activeTab === 'realtime_stream' && (
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-600" />
                    Real-Time Streaming Engine & Event Pipeline
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Thought Machine Vault continuous event-driven postings pipeline, real-time balance calculations, and sub-second stream processing</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Stream Status</span>
                    <div className="text-sm font-bold text-emerald-600 flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Streaming Live
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Event Latency</span>
                    <div className="text-sm font-bold font-mono text-slate-900">&lt; 1.8 ms</div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Stream Throughput</span>
                    <div className="text-sm font-bold font-mono text-slate-900">14,250 events/sec</div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Ledger Sync</span>
                    <div className="text-sm font-bold text-emerald-600">Zero-Loss Real-Time GL</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => handleTimeTravel(1)}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-xs"
                  >
                    <Play className="w-4 h-4 text-emerald-400" /> Stream Real-Time Accruals (+1 Day)
                  </button>

                  <button
                    onClick={() => handleTimeTravel(30)}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-xs"
                  >
                    <Calendar className="w-4 h-4 text-blue-400" /> Fast Forward Stream (+30 Days)
                  </button>
                </div>

                <div className="p-4 bg-slate-900 text-slate-300 font-mono text-xs rounded-xl border border-slate-800 space-y-2">
                  <div className="text-emerald-400 font-bold flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                    Continuous Event Stream Active
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Virtual Engine Clock: <strong className="text-white">{clock}</strong>. Replaced batch processing windows with Thought Machine Vault real-time streaming: balances and smart contract conditions evaluate synchronously upon event arrival.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: API GATEWAY & MONITORING */}
          {activeTab === 'api_monitoring' && (
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-slate-900" />
                    Core Banking API Gateway & Smart Contract Compiler
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Monitor gRPC / REST API throughput, JSON endpoint schemas, and AI smart contract compiler</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Gateway Health</span>
                    <div className="text-sm font-bold text-emerald-600 flex items-center gap-1.5">
                      <Activity className="w-4 h-4" /> 99.998% Uptime
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Avg Response Latency</span>
                    <div className="text-sm font-bold font-mono text-slate-900">1.84 ms</div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Active API Credentials</span>
                    <div className="text-sm font-bold font-mono text-slate-900">14 OAuth Clients</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab('ai_compiler')}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-400" /> Launch AI Smart Contract Compiler & DSL
                  </button>

                  <button
                    onClick={() => alert('API Health Ping Probe Sent! Latency: 1.2ms (STATUS: 200 OK)')}
                    className="px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-2"
                  >
                    <Activity className="w-4 h-4 text-emerald-600" /> Run Endpoint Ping Probe
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
