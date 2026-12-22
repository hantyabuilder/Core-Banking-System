import { Account, Posting, PostingLeg, SmartContract, SimulationLog, FinancialMetric, SwiftMessage, SwiftMessageType, SwiftStatus } from './types';
import { PREDEFINED_CONTRACTS, INTERNAL_REVENUE_ACC, INTERNAL_EXPENSE_ACC, INTERNAL_CASH_ACC } from './predefinedContracts';

export const NOSTRO_JPMORGAN_USD = 'NOSTRO-JPMORGAN-USD';
export const NOSTRO_CITIBANK_USD = 'NOSTRO-CITIBANK-USD';
export const NOSTRO_HSBC_EUR = 'NOSTRO-HSBC-EUR';
export const NOSTRO_DBS_SGD = 'NOSTRO-DBS-SGD';

// Helper to format dates
export function formatDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function parseDateString(dateStr: string): Date {
  return new Date(dateStr);
}

// Initial seed data for the core banking engine
export const INITIAL_INTERNAL_ACCOUNTS: { [id: string]: Account } = {
  [INTERNAL_CASH_ACC]: {
    id: INTERNAL_CASH_ACC,
    name: 'External Cash Vault (Interbank Counterparty)',
    productId: 'internal_vault',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { DEFAULT: 10000000000 }, // Cash reserves
    instanceParameters: {},
    isInternal: true
  },
  [INTERNAL_REVENUE_ACC]: {
    id: INTERNAL_REVENUE_ACC,
    name: 'Bank Revenue Account (General Ledger)',
    productId: 'internal_gl',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { DEFAULT: 0 },
    instanceParameters: {},
    isInternal: true
  },
  [INTERNAL_EXPENSE_ACC]: {
    id: INTERNAL_EXPENSE_ACC,
    name: 'Bank Expense Account (General Ledger)',
    productId: 'internal_gl',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { DEFAULT: 0 },
    instanceParameters: {},
    isInternal: true
  },
  [NOSTRO_JPMORGAN_USD]: {
    id: NOSTRO_JPMORGAN_USD,
    name: 'JPMorgan Chase NY - USD Nostro Mirror (CHASUS33)',
    productId: 'nostro_mirror',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { 'DEFAULT:USD': 1500000 }, // $1,500,000 USD
    instanceParameters: { bic: 'CHASUS33XXX', currency: 'USD' },
    isInternal: true
  },
  [NOSTRO_CITIBANK_USD]: {
    id: NOSTRO_CITIBANK_USD,
    name: 'Citibank N.A. NY - USD Nostro Mirror (CITIUS33)',
    productId: 'nostro_mirror',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { 'DEFAULT:USD': 850000 }, // $850,000 USD
    instanceParameters: { bic: 'CITIUS33XXX', currency: 'USD' },
    isInternal: true
  },
  [NOSTRO_HSBC_EUR]: {
    id: NOSTRO_HSBC_EUR,
    name: 'HSBC Bank London - EUR Nostro Mirror (MIDLGB22)',
    productId: 'nostro_mirror',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { 'DEFAULT:EUR': 620000 }, // €620,000 EUR
    instanceParameters: { bic: 'MIDLGB22XXX', currency: 'EUR' },
    isInternal: true
  },
  [NOSTRO_DBS_SGD]: {
    id: NOSTRO_DBS_SGD,
    name: 'DBS Bank Singapore - SGD Nostro Mirror (DBSSSGSG)',
    productId: 'nostro_mirror',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { 'DEFAULT:SGD': 450000 }, // S$450,000 SGD
    instanceParameters: { bic: 'DBSSSGSGXXX', currency: 'SGD' },
    isInternal: true
  }
};


export const INITIAL_CUSTOMER_ACCOUNTS: { [id: string]: Account } = {
  'ACC-SAVINGS-001': {
    id: 'ACC-SAVINGS-001',
    name: 'Budi Santoso (Savings Account)',
    productId: 'savings_account',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { DEFAULT: 15000000, ACCRUED_INTEREST_PAYABLE: 0 }, // 15 M IDR
    instanceParameters: {
      interest_rate: '0.06', // 6% p.a. interest override
      minimum_balance: '1000000', // 1M IDR min balance
      monthly_fee: '20000' // 20k IDR fee
    }
  },
  'ACC-LOAN-002': {
    id: 'ACC-LOAN-002',
    name: 'Rian Wijaya (Multi-Purpose Loan)',
    productId: 'personal_loan',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { DEFAULT: -50000000, ACCRUED_INTEREST_RECEIVABLE: 0 }, // owes 50M IDR principal
    instanceParameters: {
      loan_principal: '50000000',
      interest_rate: '0.12', // 12% p.a.
      monthly_payment: '4500000'
    }
  },
  'ACC-CARD-003': {
    id: 'ACC-CARD-003',
    name: 'Siti Aminah (Visa Signature Card)',
    productId: 'credit_card',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { DEFAULT: -3500000 }, // outstanding balance 3.5M IDR
    instanceParameters: {
      credit_limit: '20000000', // 20M limit
      interest_rate: '0.24', // 24% p.a.
      monthly_annual_fee: '360000' // 360k annual fee
    }
  },
  'ACC-TRADE-004': {
    id: 'ACC-TRADE-004',
    name: 'Global Trade Solutions Corp (Letter of Credit & BG)',
    productId: 'trade_finance_lc',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { DEFAULT: 500000000, CASH_MARGIN: 50000000, LC_OUTSTANDING: -250000000 }, // 500M cash, 50M margin, 250M LC issued
    instanceParameters: {
      facility_limit: '1000000000', // 1 Billion IDR limit
      margin_requirement_pct: '0.20', // 20%
      issuance_fee_rate: '0.015' // 1.5% p.a.
    }
  },
  'ACC-MULTI-005': {
    id: 'ACC-MULTI-005',
    name: 'Nusantara Global Exporters (Multi-Currency Vault)',
    productId: 'savings_account',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    balances: { DEFAULT: 500000000, 'DEFAULT:USD': 25000, 'DEFAULT:EUR': 12000 }, // 500M IDR, 25k USD, 12k EUR
    instanceParameters: {
      interest_rate: '0.05',
      minimum_balance: '10000000',
      monthly_fee: '50000'
    }
  }
};

export const INITIAL_POSTINGS: Posting[] = [
  {
    id: 'PST-SEED-001',
    timestamp: '2026-08-01T09:00:00Z',
    description: 'Initial Deposit Budi Santoso',
    legs: [
      { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: -15000000 },
      { accountId: 'ACC-SAVINGS-001', address: 'DEFAULT', asset: 'IDR', amount: 15000000 }
    ]
  },
  {
    id: 'PST-SEED-002',
    timestamp: '2026-08-01T10:30:00Z',
    description: 'Loan Disbursement Rian Wijaya (Asset Creation)',
    legs: [
      { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: 50000000 },
      { accountId: 'ACC-LOAN-002', address: 'DEFAULT', asset: 'IDR', amount: -50000000 }
    ]
  },
  {
    id: 'PST-SEED-003',
    timestamp: '2026-08-01T14:15:00Z',
    description: 'Supermarket POS Purchase Siti Aminah',
    legs: [
      { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: 3500000 },
      { accountId: 'ACC-CARD-003', address: 'DEFAULT', asset: 'IDR', amount: -3500000 }
    ]
  },
  {
    id: 'PST-SEED-004',
    timestamp: '2026-08-01T16:00:00Z',
    description: 'Letter of Credit Issuance (Shanghai Marine Supplies) - Cash Margin Ring-fenced',
    legs: [
      { accountId: 'ACC-TRADE-004', address: 'DEFAULT', asset: 'IDR', amount: -50000000 },
      { accountId: 'ACC-TRADE-004', address: 'CASH_MARGIN', asset: 'IDR', amount: 50000000 },
      { accountId: 'ACC-TRADE-004', address: 'LC_OUTSTANDING', asset: 'IDR', amount: -250000000 },
      { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT', asset: 'IDR', amount: 250000000 }
    ]
  },
  {
    id: 'PST-SEED-005',
    timestamp: '2026-08-01T17:00:00Z',
    description: 'Multi-Currency Export Trade Settlement (USD 25,000 & EUR 12,000)',
    legs: [
      { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT:USD', asset: 'USD', amount: -25000, exchangeRate: 15500 },
      { accountId: 'ACC-MULTI-005', address: 'DEFAULT', asset: 'USD', amount: 25000, exchangeRate: 15500 },
      { accountId: INTERNAL_CASH_ACC, address: 'DEFAULT:EUR', asset: 'EUR', amount: -12000, exchangeRate: 16800 },
      { accountId: 'ACC-MULTI-005', address: 'DEFAULT', asset: 'EUR', amount: 12000, exchangeRate: 16800 }
    ]
  }
];

export const INITIAL_SWIFT_MESSAGES: SwiftMessage[] = [
  {
    id: 'SWIFT-20260801-103101',
    messageType: 'MT103',
    direction: 'OUTWARD',
    senderBic: 'BNIAIDJAXXX',
    receiverBic: 'CHASUS33XXX',
    senderAccount: 'ACC-MULTI-005',
    senderName: 'Nusantara Global Exporters',
    beneficiaryName: 'Acme Industrial Machinery LLC',
    beneficiaryAccountOrIban: 'US89371029381029',
    beneficiaryBic: 'CHASUS33XXX',
    currency: 'USD',
    amount: 15000,
    exchangeRate: 15500,
    chargeBearer: 'SHA',
    cableFee: 150000,
    remittanceInfo: 'Invoice #INV-2026-9912 High Speed Turbines',
    status: 'SETTLED',
    timestamp: '2026-08-01T11:00:00Z',
    rawPayload: `{1:F01BNIAIDJAXXX0000000000}\n{2:I103CHASUS33XXXXN}\n{4:\n:20:SWIFT20260801103101\n:23B:CRED\n:32A:260801USD15000,00\n:50K:/ACC-MULTI-005\nNusantara Global Exporters\nJakarta, Indonesia\n:57A:CHASUS33XXX\n:59:/US89371029381029\nAcme Industrial Machinery LLC\nNew York, NY, USA\n:71A:SHA\n:70:Invoice #INV-2026-9912 High Speed Turbines\n-}`,
    postingId: 'PST-SEED-005'
  },
  {
    id: 'SWIFT-20260801-103102',
    messageType: 'MT103',
    direction: 'INWARD',
    senderBic: 'MIDLGB22XXX',
    receiverBic: 'BNIAIDJAXXX',
    senderAccount: 'NOSTRO-HSBC-EUR',
    senderName: 'Siemens Energy AG Europe',
    beneficiaryName: 'Nusantara Global Exporters',
    beneficiaryAccountOrIban: 'ACC-MULTI-005',
    beneficiaryBic: 'BNIAIDJAXXX',
    currency: 'EUR',
    amount: 12000,
    exchangeRate: 16800,
    chargeBearer: 'OUR',
    cableFee: 0,
    remittanceInfo: 'Payment for Export Order #EUR-9821',
    status: 'SETTLED',
    timestamp: '2026-08-01T15:30:00Z',
    rawPayload: `{1:F01MIDLGB22XXX0000000000}\n{2:I103BNIAIDJAXXXXN}\n{4:\n:20:SWIFT20260801103102\n:23B:CRED\n:32A:260801EUR12000,00\n:50K:/DE89370000109283\nSiemens Energy AG Europe\nFrankfurt, Germany\n:57A:BNIAIDJAXXX\n:59:/ACC-MULTI-005\nNusantara Global Exporters\nJakarta, Indonesia\n:71A:OUR\n:70:Payment for Export Order #EUR-9821\n-}`,
    postingId: 'PST-SEED-005'
  },
  {
    id: 'SWIFT-20260801-700103',
    messageType: 'MT700',
    direction: 'OUTWARD',
    senderBic: 'BNIAIDJAXXX',
    receiverBic: 'BKCHCNBJXXX',
    senderAccount: 'ACC-TRADE-004',
    senderName: 'Global Trade Solutions Corp',
    beneficiaryName: 'Shanghai Marine Supplies Heavy Ind.',
    beneficiaryAccountOrIban: 'CN102938102938',
    beneficiaryBic: 'BKCHCNBJXXX',
    currency: 'USD',
    amount: 120000,
    exchangeRate: 15500,
    chargeBearer: 'SHA',
    cableFee: 250000,
    remittanceInfo: 'Irrevocable LC for Heavy Vessel Machinery Parts',
    status: 'SENT_ACK',
    timestamp: '2026-08-01T16:15:00Z',
    rawPayload: `{1:F01BNIAIDJAXXX0000000000}\n{2:I700BKCHCNBJXXXXN}\n{4:\n:20:SWIFT20260801700103\n:27:1/1\n:40A:IRREVOCABLE\n:31C:260801\n:31D:261101CHINA\n:50:Global Trade Solutions Corp, Jakarta\n:59:Shanghai Marine Supplies Heavy Ind., Shanghai\n:32B:USD120000,00\n:41A:BKCHCNBJXXX BY DEF PAYMENT\n:45A:HEAVY VESSEL MACHINERY PARTS FOB SHANGHAI\n-}`
  }
];

export class CoreBankingEngine {
  accounts: { [id: string]: Account } = {};
  contracts: { [id: string]: SmartContract } = {};
  postings: Posting[] = [];
  swiftMessages: SwiftMessage[] = [];
  virtualClock: string = '2026-08-01'; // Simulated current date
  logs: SimulationLog[] = [];
  dayCounter: number = 0;

  constructor(customContracts: SmartContract[] = []) {
    // Load predefined and custom contracts
    [...PREDEFINED_CONTRACTS, ...customContracts].forEach(contract => {
      this.contracts[contract.id] = contract;
    });

    // Reset accounts and seed
    this.reset();
  }

  reset() {
    this.accounts = {};
    
    // Seed standard internal accounts
    Object.keys(INITIAL_INTERNAL_ACCOUNTS).forEach(id => {
      this.accounts[id] = JSON.parse(JSON.stringify(INITIAL_INTERNAL_ACCOUNTS[id]));
    });

    // Seed customer accounts
    Object.keys(INITIAL_CUSTOMER_ACCOUNTS).forEach(id => {
      this.accounts[id] = JSON.parse(JSON.stringify(INITIAL_CUSTOMER_ACCOUNTS[id]));
    });

    this.postings = JSON.parse(JSON.stringify(INITIAL_POSTINGS));
    this.swiftMessages = JSON.parse(JSON.stringify(INITIAL_SWIFT_MESSAGES));
    this.virtualClock = '2026-08-01';
    this.dayCounter = 0;
    this.logs = [
      {
        timestamp: '2026-08-01',
        type: 'SUCCESS',
        message: 'Vault Core Engine successfully initialized with Multi-Currency & SWIFT Gateway support.',
        details: 'Connected 4 customer accounts, 4 Nostro mirror accounts (JPMorgan, Citibank, HSBC, DBS), SWIFT FIN gateway, and 5 smart contracts.'
      }
    ];

    // Recalculate balances from initial postings just to ensure total integrity
    this.rebuildBalancesFromPostings();
  }


  // Re-verify and rebuild ledger balances to ensure pure double-entry safety across multi-currency assets
  rebuildBalancesFromPostings() {
    // Zero out customer and internal balances, keeping structure
    Object.keys(this.accounts).forEach(id => {
      Object.keys(this.accounts[id].balances).forEach(address => {
        this.accounts[id].balances[address] = 0;
      });
    });

    // Apply each posting
    this.postings.forEach(posting => {
      posting.legs.forEach(leg => {
        const acc = this.accounts[leg.accountId];
        if (acc) {
          const asset = (leg.asset || 'IDR').toUpperCase();
          const targetAddressKey = asset === 'IDR' ? leg.address : `${leg.address}:${asset}`;
          if (acc.balances[targetAddressKey] === undefined) {
            acc.balances[targetAddressKey] = 0;
          }
          acc.balances[targetAddressKey] += leg.amount;
        }
      });
    });
  }

  // Helper to retrieve account balance for a specific address and asset code
  getAccountBalance(account: Account, address: string = 'DEFAULT', asset: string = 'IDR'): number {
    const assetCode = (asset || 'IDR').toUpperCase();
    const key = assetCode === 'IDR' ? address : `${address}:${assetCode}`;
    return account.balances[key] || 0;
  }

  // Helper to list all distinct currencies / assets held across an account's balance keys
  getAccountCurrencies(account: Account): string[] {
    const assets = new Set<string>(['IDR']);
    Object.keys(account.balances).forEach(key => {
      if (key.includes(':')) {
        const parts = key.split(':');
        if (parts[1]) assets.add(parts[1].toUpperCase());
      }
    });
    return Array.from(assets);
  }

  addCustomContract(contract: SmartContract) {
    this.contracts[contract.id] = contract;
    this.logs.push({
      timestamp: this.virtualClock,
      type: 'SUCCESS',
      message: `New Smart Contract Compiled: ${contract.name} (v${contract.version})`,
      details: `Added new financial product to catalog. Pre-posting hooks and automated schedules enabled.`
    });
  }

  // Double-entry accounting validator & executer with Multi-Currency support
  processPosting(posting: Posting): { success: boolean; reason?: string } {
    // 1. Verify balanced legs: group by asset code and evaluate base currency equilibrium
    const assetSums: { [asset: string]: number } = {};
    let baseCurrencySum = 0;

    posting.legs.forEach(leg => {
      const asset = (leg.asset || 'IDR').toUpperCase();
      assetSums[asset] = (assetSums[asset] || 0) + leg.amount;
      const rate = leg.exchangeRate || 1;
      baseCurrencySum += leg.amount * rate;
    });

    const assetsUsed = Object.keys(assetSums);
    if (assetsUsed.length > 1) {
      // Multi-currency FX posting: evaluate base currency total equilibrium
      if (Math.abs(baseCurrencySum) > 0.01) {
        return {
          success: false,
          reason: `Posting rejected: Multi-currency double-entry imbalance! Base currency difference: ${baseCurrencySum.toFixed(2)}`
        };
      }
    } else {
      // Single currency posting: exact sum for that asset MUST equal 0
      const primaryAsset = assetsUsed[0] || 'IDR';
      const sum = assetSums[primaryAsset];
      if (Math.abs(sum) > 0.001) {
        return {
          success: false,
          reason: `Posting rejected: Double-entry imbalance for asset ${primaryAsset}! Difference: ${sum.toLocaleString('id-ID')}`
        };
      }
    }

    // 2. Verify existence & check pre_posting_hooks on involved accounts
    for (const leg of posting.legs) {
      const acc = this.accounts[leg.accountId];
      if (!acc) {
        return {
          success: false,
          reason: `Posting rejected: Target account '${leg.accountId}' not found.`
        };
      }

      if (acc.status === 'FROZEN') {
        return {
          success: false,
          reason: `Posting rejected: Account '${acc.name}' is currently frozen.`
        };
      }

      if (acc.status === 'CLOSED') {
        return {
          success: false,
          reason: `Posting rejected: Account '${acc.name}' has been closed.`
        };
      }

      // Execute smart contract pre-posting check
      const contract = this.contracts[acc.productId];
      if (contract && contract.prePostingHook) {
        const check = contract.prePostingHook(posting, acc, this.accounts);
        if (!check.allowed) {
          return {
            success: false,
            reason: `Rejected by Smart Contract (${contract.name}): ${check.reason || 'Violates product rules.'}`
          };
        }
      }
    }

    // 3. Complete Transaction & Update Ledgers
    posting.legs.forEach(leg => {
      const acc = this.accounts[leg.accountId];
      const asset = (leg.asset || 'IDR').toUpperCase();
      const targetAddressKey = asset === 'IDR' ? leg.address : `${leg.address}:${asset}`;

      if (acc.balances[targetAddressKey] === undefined) {
        acc.balances[targetAddressKey] = 0;
      }
      acc.balances[targetAddressKey] += leg.amount;
    });

    this.postings.push(posting);
    
    // Output short logging
    this.logs.push({
      timestamp: this.virtualClock,
      type: 'POSTING',
      message: posting.description,
      details: posting.legs.map(l => {
        const asset = (l.asset || 'IDR').toUpperCase();
        const symbol = asset === 'USD' ? '$' : asset === 'EUR' ? '€' : asset === 'GBP' ? '£' : 'Rp';
        const rateInfo = l.exchangeRate ? ` @ ${l.exchangeRate}` : '';
        return `${this.accounts[l.accountId]?.name || l.accountId} (${l.address} [${asset}]): ${l.amount > 0 ? '+' : ''}${symbol}${Math.abs(l.amount).toLocaleString('id-ID')}${rateInfo}`;
      }).join(' | ')
    });

    return { success: true };
  }

  // Fast-Forward Simulated Time Clock
  advanceTimeByDays(days: number) {
    const startDate = parseDateString(this.virtualClock);
    
    for (let i = 0; i < days; i++) {
      startDate.setDate(startDate.getDate() + 1);
      this.virtualClock = formatDateString(startDate);
      this.dayCounter++;

      const isMonthEnd = this.dayCounter % 30 === 0;

      // Log daily summary start
      let dailyScheduledPostings: Posting[] = [];

      // Run Scheduled Hooks for all customer accounts
      Object.keys(this.accounts).forEach(accId => {
        const acc = this.accounts[accId];
        if (acc.isInternal) return; // Standard accounts only

        const contract = this.contracts[acc.productId];
        if (!contract || !contract.scheduledEventHook) return;

        // Daily interest accrual hook
        let legs = contract.scheduledEventHook('ACCRUE_INTEREST', acc, this.virtualClock, this.accounts);
        if (legs && legs.length > 0) {
          dailyScheduledPostings.push({
            id: `PST-SCHED-ACCR-${accId}-${this.virtualClock}`,
            timestamp: `${this.virtualClock}T23:59:59Z`,
            description: `[Schedule: ACCRUE_INTEREST] Daily interest accrual ${acc.name}`,
            legs
          });
        }

        // Additional daily penalty checks (e.g. overdraft checkout)
        let overdraftLegs = contract.scheduledEventHook('ACCRUE_OVERDRAFT_FEE', acc, this.virtualClock, this.accounts);
        if (overdraftLegs && overdraftLegs.length > 0) {
          dailyScheduledPostings.push({
            id: `PST-SCHED-ODFEE-${accId}-${this.virtualClock}`,
            timestamp: `${this.virtualClock}T23:59:59Z`,
            description: `[Schedule: OVERDRAFT_PENALTY] Daily overdraft fee ${acc.name}`,
            legs: overdraftLegs
          });
        }

        // Monthly events (Every 30 simulated days)
        if (isMonthEnd) {
          // Pay accrued interest
          let payoutLegs = contract.scheduledEventHook('PAY_INTEREST', acc, this.virtualClock, this.accounts);
          if (payoutLegs && payoutLegs.length > 0) {
            dailyScheduledPostings.push({
              id: `PST-SCHED-PAYI-${accId}-${this.virtualClock}`,
              timestamp: `${this.virtualClock}T23:59:59Z`,
              description: `[Schedule: PAY_INTEREST] Monthly interest payout to ${acc.name}`,
              legs: payoutLegs
            });
          }

          // Charge maintenance/minimum-balance fees
          let feeLegs = contract.scheduledEventHook('CHARGE_FEES', acc, this.virtualClock, this.accounts);
          if (feeLegs && feeLegs.length > 0) {
            dailyScheduledPostings.push({
              id: `PST-SCHED-FEE-${accId}-${this.virtualClock}`,
              timestamp: `${this.virtualClock}T23:59:59Z`,
              description: `[Schedule: CHARGE_FEES] Monthly maintenance fee charge ${acc.name}`,
              legs: feeLegs
            });
          }

          // Bill Amortized Interest & Loan Installment
          let loanLegs = contract.scheduledEventHook('BILL_INSTALLMENT', acc, this.virtualClock, this.accounts);
          if (loanLegs && loanLegs.length > 0) {
            dailyScheduledPostings.push({
              id: `PST-SCHED-BILL-${accId}-${this.virtualClock}`,
              timestamp: `${this.virtualClock}T23:59:59Z`,
              description: `[Schedule: BILL_INSTALLMENT] Loan installment billing ${acc.name}`,
              legs: loanLegs
            });
          }

          // Credit Card Annual Fee share charge
          let cardFeeLegs = contract.scheduledEventHook('CHARGE_ANNUAL_FEE', acc, this.virtualClock, this.accounts);
          if (cardFeeLegs && cardFeeLegs.length > 0) {
            dailyScheduledPostings.push({
              id: `PST-SCHED-CARD-${accId}-${this.virtualClock}`,
              timestamp: `${this.virtualClock}T23:59:59Z`,
              description: `[Schedule: CHARGE_ANNUAL_FEE] Annual card fee charge ${acc.name}`,
              legs: cardFeeLegs
            });
          }
        }
      });

      // Process any generated scheduled postings
      if (dailyScheduledPostings.length > 0) {
        let successfulSchedules = 0;
        dailyScheduledPostings.forEach(p => {
          const res = this.processPosting(p);
          if (res.success) {
            successfulSchedules++;
          } else {
            this.logs.push({
              timestamp: this.virtualClock,
              type: 'WARNING',
              message: `Failed to execute automated schedule: ${p.description}`,
              details: res.reason
            });
          }
        });

        if (successfulSchedules > 0) {
          this.logs.push({
            timestamp: this.virtualClock,
            type: 'INFO',
            message: `Advanced time +1 day (${this.virtualClock}). Executed ${successfulSchedules} automated financial schedules.`,
          });
        }
      } else {
        this.logs.push({
          timestamp: this.virtualClock,
          type: 'INFO',
          message: `Advanced time +1 day (${this.virtualClock}). No scheduled activity.`
        });
      }
    }
  }

  // Get total balances grouped for General Ledger Balance Sheet and Profit/Loss
  getFinancialMetrics(): FinancialMetric[] {
    // Return sample timeline entries or calculate active balance sheet
    // Let's return the current active metrics
    const assets = Object.values(this.accounts)
      .filter(a => a.id === INTERNAL_CASH_ACC || a.productId === 'personal_loan')
      .reduce((sum, a) => {
        if (a.id === INTERNAL_CASH_ACC) return sum + (a.balances['DEFAULT'] || 0);
        // For loan, customer owes money (represented as negative DEFAULT).
        // This negative value is an ASSET for the bank (accounts receivable)
        return sum + Math.max(0, -(a.balances['DEFAULT'] || 0));
      }, 0);

    const liabilities = Object.values(this.accounts)
      .filter(a => a.productId === 'savings_account' || a.productId === 'current_account')
      .reduce((sum, a) => {
        // Customer positive balance is a liability for the bank (accounts payable)
        const def = a.balances['DEFAULT'] || 0;
        const accrued = a.balances['ACCRUED_INTEREST_PAYABLE'] || 0;
        return sum + Math.max(0, def) + Math.max(0, accrued);
      }, 0);

    const revenue = this.accounts[INTERNAL_REVENUE_ACC]?.balances['DEFAULT'] || 0;
    const expenses = Math.abs(this.accounts[INTERNAL_EXPENSE_ACC]?.balances['DEFAULT'] || 0);

    return [
      {
        date: this.virtualClock,
        revenue,
        expenses,
        assets,
        liabilities
      }
    ];
  }

  // SWIFT Message Processing Logic
  sendOutwardSwiftMT103(data: {
    senderAccount: string;
    beneficiaryName: string;
    beneficiaryAccountOrIban: string;
    beneficiaryBic: string;
    currency: string;
    amount: number;
    exchangeRate?: number;
    nostroAccountId: string;
    chargeBearer: 'SHA' | 'OUR' | 'BEN';
    cableFee: number;
    remittanceInfo?: string;
  }): { success: boolean; swiftMessage?: SwiftMessage; reason?: string } {
    const acc = this.accounts[data.senderAccount];
    if (!acc) return { success: false, reason: `Sender account ${data.senderAccount} not found.` };

    const nostro = this.accounts[data.nostroAccountId];
    if (!nostro) return { success: false, reason: `Nostro mirror account ${data.nostroAccountId} not found.` };

    const currency = (data.currency || 'USD').toUpperCase();
    const rate = data.exchangeRate || 1;
    const msgId = `SWIFT-${this.virtualClock.replace(/-/g, '')}-${Math.floor(100000 + Math.random() * 900000)}`;

    // Build Posting Legs
    const legs: PostingLeg[] = [];

    // 1. Debit ordering customer account for transfer amount
    legs.push({
      accountId: acc.id,
      address: 'DEFAULT',
      asset: currency,
      amount: -data.amount,
      exchangeRate: rate
    });

    // 2. Credit Nostro account
    legs.push({
      accountId: nostro.id,
      address: 'DEFAULT',
      asset: currency,
      amount: data.amount,
      exchangeRate: rate
    });

    // 3. Handle Cable Fee if applicable
    if (data.cableFee > 0) {
      legs.push({
        accountId: acc.id,
        address: 'DEFAULT',
        asset: 'IDR',
        amount: -data.cableFee
      });
      legs.push({
        accountId: INTERNAL_REVENUE_ACC,
        address: 'DEFAULT',
        asset: 'IDR',
        amount: data.cableFee
      });
    }

    const posting: Posting = {
      id: `PST-SWIFT-${msgId}`,
      timestamp: `${this.virtualClock}T12:00:00Z`,
      description: `SWIFT Outward MT103 Wire: ${currency} ${data.amount.toLocaleString('id-ID')} to ${data.beneficiaryName} (${data.beneficiaryBic})`,
      legs
    };

    const res = this.processPosting(posting);
    if (!res.success) return { success: false, reason: res.reason };

    // Format SWIFT FIN Payload
    const rawPayload = `{1:F01BNIAIDJAXXX0000000000}
{2:I103${data.beneficiaryBic.padEnd(12, 'X')}N}
{4:
:20:${msgId.replace(/-/g, '')}
:23B:CRED
:32A:${this.virtualClock.replace(/-/g, '').substring(2)}${currency}${data.amount.toFixed(2).replace('.', ',')}
:50K:/${acc.id}
${acc.name}
Jakarta, Indonesia
:57A:${data.beneficiaryBic}
:59:/${data.beneficiaryAccountOrIban}
${data.beneficiaryName}
:71A:${data.chargeBearer}
${data.remittanceInfo ? `:70:${data.remittanceInfo}\n` : ''}-}`;

    const swiftMsg: SwiftMessage = {
      id: msgId,
      messageType: 'MT103',
      direction: 'OUTWARD',
      senderBic: 'BNIAIDJAXXX',
      receiverBic: data.beneficiaryBic,
      senderAccount: acc.id,
      senderName: acc.name,
      beneficiaryName: data.beneficiaryName,
      beneficiaryAccountOrIban: data.beneficiaryAccountOrIban,
      beneficiaryBic: data.beneficiaryBic,
      currency,
      amount: data.amount,
      exchangeRate: rate,
      chargeBearer: data.chargeBearer,
      cableFee: data.cableFee,
      remittanceInfo: data.remittanceInfo,
      status: 'SETTLED',
      timestamp: `${this.virtualClock}T12:00:00Z`,
      rawPayload,
      postingId: posting.id
    };

    this.swiftMessages.unshift(swiftMsg);

    this.logs.push({
      timestamp: this.virtualClock,
      type: 'SUCCESS',
      message: `SWIFT Outward MT103 Sent & ACK'd: ${swiftMsg.id}`,
      details: `Dispatched ${currency} ${data.amount.toLocaleString()} via Nostro ${nostro.name} to ${data.beneficiaryName}`
    });

    return { success: true, swiftMessage: swiftMsg };
  }

  receiveInwardSwiftMT103(data: {
    senderBic: string;
    senderName: string;
    beneficiaryAccount: string;
    currency: string;
    amount: number;
    exchangeRate?: number;
    nostroAccountId: string;
    remittanceInfo?: string;
  }): { success: boolean; swiftMessage?: SwiftMessage; reason?: string } {
    const acc = this.accounts[data.beneficiaryAccount];
    if (!acc) return { success: false, reason: `Beneficiary account ${data.beneficiaryAccount} not found.` };

    const nostro = this.accounts[data.nostroAccountId];
    if (!nostro) return { success: false, reason: `Nostro mirror account ${data.nostroAccountId} not found.` };

    const currency = (data.currency || 'USD').toUpperCase();
    const rate = data.exchangeRate || 1;
    const msgId = `SWIFT-${this.virtualClock.replace(/-/g, '')}-${Math.floor(100000 + Math.random() * 900000)}`;

    const legs: PostingLeg[] = [
      {
        accountId: nostro.id,
        address: 'DEFAULT',
        asset: currency,
        amount: -data.amount,
        exchangeRate: rate
      },
      {
        accountId: acc.id,
        address: 'DEFAULT',
        asset: currency,
        amount: data.amount,
        exchangeRate: rate
      }
    ];

    const posting: Posting = {
      id: `PST-SWIFTIN-${msgId}`,
      timestamp: `${this.virtualClock}T12:00:00Z`,
      description: `SWIFT Inward MT103 Settlement: ${currency} ${data.amount.toLocaleString('id-ID')} from ${data.senderName} (${data.senderBic})`,
      legs
    };

    const res = this.processPosting(posting);
    if (!res.success) return { success: false, reason: res.reason };

    const rawPayload = `{1:F01${data.senderBic.padEnd(12, 'X')}0000000000}
{2:I103BNIAIDJAXXXXN}
{4:
:20:${msgId.replace(/-/g, '')}
:23B:CRED
:32A:${this.virtualClock.replace(/-/g, '').substring(2)}${currency}${data.amount.toFixed(2).replace('.', ',')}
:50K:${data.senderName}
:57A:BNIAIDJAXXX
:59:/${acc.id}
${acc.name}
:71A:OUR
${data.remittanceInfo ? `:70:${data.remittanceInfo}\n` : ''}-}`;

    const swiftMsg: SwiftMessage = {
      id: msgId,
      messageType: 'MT103',
      direction: 'INWARD',
      senderBic: data.senderBic,
      receiverBic: 'BNIAIDJAXXX',
      senderAccount: nostro.id,
      senderName: data.senderName,
      beneficiaryName: acc.name,
      beneficiaryAccountOrIban: acc.id,
      beneficiaryBic: 'BNIAIDJAXXX',
      currency,
      amount: data.amount,
      exchangeRate: rate,
      chargeBearer: 'OUR',
      cableFee: 0,
      remittanceInfo: data.remittanceInfo,
      status: 'SETTLED',
      timestamp: `${this.virtualClock}T12:00:00Z`,
      rawPayload,
      postingId: posting.id
    };

    this.swiftMessages.unshift(swiftMsg);

    this.logs.push({
      timestamp: this.virtualClock,
      type: 'SUCCESS',
      message: `SWIFT Inward MT103 Settled: ${swiftMsg.id}`,
      details: `Received ${currency} ${data.amount.toLocaleString()} into ${acc.name} via Nostro ${nostro.name}`
    });

    return { success: true, swiftMessage: swiftMsg };
  }
}

