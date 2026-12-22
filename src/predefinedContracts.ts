import { SmartContract, Account, Posting, PostingLeg } from './types';

// Standard Internal Bank Accounts
export const INTERNAL_REVENUE_ACC = 'INTERNAL-REVENUE';
export const INTERNAL_EXPENSE_ACC = 'INTERNAL-EXPENSE';
export const INTERNAL_CASH_ACC = 'INTERNAL-CASH-VAULT';

export const PREDEFINED_CONTRACTS: SmartContract[] = [
  {
    id: 'savings_account',
    name: 'Savings Account (High-Yield)',
    version: '2.1.0',
    description: 'High-yield savings account with daily accrued interest paid monthly and penalty fees for minimum balance breaches.',
    parameters: [
      {
        name: 'interest_rate',
        displayName: 'Annual Interest Rate (p.a.)',
        type: 'DECIMAL',
        defaultValue: '0.055',
        description: 'Annual interest rate (e.g. 0.055 for 5.5%).'
      },
      {
        name: 'minimum_balance',
        displayName: 'Minimum Balance (IDR)',
        type: 'INTEGER',
        defaultValue: '500000',
        description: 'Minimum balance threshold required to waive monthly fee.'
      },
      {
        name: 'monthly_fee',
        displayName: 'Monthly Penalty Fee (IDR)',
        type: 'INTEGER',
        defaultValue: '15000',
        description: 'Monthly fee charged if account balance drops below the minimum limit.'
      }
    ],
    code: `
# Thought Machine Vault Core Smart Contract Template
# Product: Savings Account with Daily Accrual & Monthly Payout

api_version = "3.1.0"
display_name = "Savings Account"
description = "High-yield savings account with balance-tiered penalty checks"

@requires(parameters=True, balances="latest")
def pre_posting_hook(posting, account, global_parameters):
    # Vault Core checks transaction leg limits
    default_balance = account.balances.get("DEFAULT", 0)
    
    # Calculate impact of this transaction on the account's DEFAULT balance
    proposed_impact = sum(leg.amount for leg in posting.legs if leg.account_id == account.id and leg.address == "DEFAULT")
    
    if default_balance + proposed_impact < 0:
        return Rejected("Withdrawal rejected: Insufficient funds (Overdraft prohibited)")
        
    return Accepted()

@requires(parameters=True, balances="latest")
def scheduled_event_hook(event_name, account, current_date, all_accounts):
    legs = []
    default_balance = account.balances.get("DEFAULT", 0)
    rate = float(account.parameters.get("interest_rate", 0.055))
    
    if event_name == "ACCRUE_INTEREST":
        # Calculate daily accrued interest (Double entry booking: debit Expense, credit Accrued Interest Payable)
        if default_balance > 0:
            daily_interest = default_balance * (rate / 365)
            if daily_interest > 0.01:
                legs.append(PostingLeg(
                    account_id="INTERNAL-EXPENSE",
                    address="DEFAULT",
                    asset="IDR",
                    amount=-daily_interest # Bank expense
                ))
                legs.append(PostingLeg(
                    account_id=account.id,
                    address="ACCRUED_INTEREST_PAYABLE",
                    asset="IDR",
                    amount=daily_interest # Customer accrued liability
                ))
                
    elif event_name == "PAY_INTEREST":
        # Clear accrued payable and credit default customer balance
        accrued = account.balances.get("ACCRUED_INTEREST_PAYABLE", 0)
        if accrued > 0:
            legs.append(PostingLeg(
                account_id=account.id,
                address="ACCRUED_INTEREST_PAYABLE",
                asset="IDR",
                amount=-accrued # Debit accrued payable
            ))
            legs.append(PostingLeg(
                account_id=account.id,
                address="DEFAULT",
                asset="IDR",
                amount=accrued # Credit default balance
            ))
            
    elif event_name == "CHARGE_FEES":
        # Monthly check for minimum balance violations
        min_bal = int(account.parameters.get("minimum_balance", 500000))
        fee = int(account.parameters.get("monthly_fee", 15000))
        
        if default_balance < min_bal and fee > 0:
            # Debit customer cash, credit bank revenue
            charge_amount = min(fee, default_balance) # Don't go below 0
            if charge_amount > 0:
                legs.append(PostingLeg(
                    account_id=account.id,
                    address="DEFAULT",
                    asset="IDR",
                    amount=-charge_amount
                ))
                legs.append(PostingLeg(
                    account_id="INTERNAL-REVENUE",
                    address="DEFAULT",
                    asset="IDR",
                    amount=charge_amount
                ))
                
    return legs
`,
    prePostingHook: (posting: Posting, account: Account) => {
      const defaultBalance = account.balances['DEFAULT'] || 0;
      const proposedImpact = posting.legs
        .filter(leg => leg.accountId === account.id && leg.address === 'DEFAULT')
        .reduce((sum, leg) => sum + leg.amount, 0);

      if (defaultBalance + proposedImpact < 0) {
        return {
          allowed: false,
          reason: `Insufficient funds (Overdraft prohibited). Current balance: Rp${defaultBalance.toLocaleString('id-ID')}, attempted debit: Rp${Math.abs(proposedImpact).toLocaleString('id-ID')}`
        };
      }
      return { allowed: true };
    },
    scheduledEventHook: (eventName: string, account: Account, currentDate: string) => {
      const legs: PostingLeg[] = [];
      const defaultBalance = account.balances['DEFAULT'] || 0;
      const rate = parseFloat(account.instanceParameters['interest_rate'] || '0.055');

      if (eventName === 'ACCRUE_INTEREST') {
        if (defaultBalance > 0) {
          const dailyInterest = defaultBalance * (rate / 365);
          if (dailyInterest >= 0.01) {
            legs.push({
              accountId: INTERNAL_EXPENSE_ACC,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: -dailyInterest
            });
            legs.push({
              accountId: account.id,
              address: 'ACCRUED_INTEREST_PAYABLE',
              asset: 'IDR',
              amount: dailyInterest
            });
          }
        }
      } else if (eventName === 'PAY_INTEREST') {
        const accrued = account.balances['ACCRUED_INTEREST_PAYABLE'] || 0;
        if (accrued > 0) {
          legs.push({
            accountId: account.id,
            address: 'ACCRUED_INTEREST_PAYABLE',
            asset: 'IDR',
            amount: -accrued
          });
          legs.push({
            accountId: account.id,
            address: 'DEFAULT',
            asset: 'IDR',
            amount: accrued
          });
        }
      } else if (eventName === 'CHARGE_FEES') {
        const minBal = parseInt(account.instanceParameters['minimum_balance'] || '500000', 10);
        const fee = parseInt(account.instanceParameters['monthly_fee'] || '15000', 10);

        if (defaultBalance < minBal && fee > 0) {
          const chargeAmount = Math.min(fee, defaultBalance); // Prevent negative
          if (chargeAmount > 0) {
            legs.push({
              accountId: account.id,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: -chargeAmount
            });
            legs.push({
              accountId: INTERNAL_REVENUE_ACC,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: chargeAmount
            });
          }
        }
      }

      return legs;
    }
  },
  {
    id: 'personal_loan',
    name: 'Personal Loan (Fixed Rate)',
    version: '1.0.4',
    description: 'Fixed-term personal loan product. Begins with a negative liability balance (principal owed) accruing daily asset interest.',
    parameters: [
      {
        name: 'loan_principal',
        displayName: 'Loan Principal (IDR)',
        type: 'INTEGER',
        defaultValue: '10000000',
        description: 'Disbursed initial loan principal amount.'
      },
      {
        name: 'interest_rate',
        displayName: 'Annual Interest Rate (p.a.)',
        type: 'DECIMAL',
        defaultValue: '0.11',
        description: 'Annual loan interest rate (e.g. 0.11 for 11%).'
      },
      {
        name: 'monthly_payment',
        displayName: 'Monthly Installment (IDR)',
        type: 'INTEGER',
        defaultValue: '950000',
        description: 'Fixed monthly installment payment amount.'
      }
    ],
    code: `
# Thought Machine Vault Core Smart Contract Template
# Product: Personal Amortized Loan

api_version = "3.1.0"
display_name = "Personal Loan"
description = "Fixed rate personal loan with asset-side interest accrual"

@requires(parameters=True, balances="latest")
def pre_posting_hook(posting, account, global_parameters):
    # Only allow credits (positive amounts) to reduce debt.
    # Prevent additional withdrawals/debits on active loan account.
    proposed_impact = sum(leg.amount for leg in posting.legs if leg.account_id == account.id and leg.address == "DEFAULT")
    
    if proposed_impact < 0:
        return Rejected("Rejected: Loan account disabled for additional cash withdrawals.")
        
    return Accepted()

@requires(parameters=True, balances="latest")
def scheduled_event_hook(event_name, account, current_date, all_accounts):
    legs = []
    
    # Negative balance in DEFAULT address represents outstanding principal (what customer owes)
    principal_owed = -account.balances.get("DEFAULT", 0)
    rate = float(account.parameters.get("interest_rate", 0.11))
    
    if event_name == "ACCRUE_INTEREST":
        # Interest accrued on remaining principal.
        # Customer owes interest (Credit/Positive Accrued Receivable, Debit/Negative Bank Revenue pending settlement)
        if principal_owed > 0:
            daily_interest = principal_owed * (rate / 365)
            if daily_interest > 0.01:
                # Debit Accrued Receivable (Customer owes interest)
                legs.append(PostingLeg(
                    account_id=account.id,
                    address="ACCRUED_INTEREST_RECEIVABLE",
                    asset="IDR",
                    amount=daily_interest
                ))
                # Credit Bank Revenue (Bank recognizes income)
                legs.append(PostingLeg(
                    account_id="INTERNAL-REVENUE",
                    address="DEFAULT",
                    asset="IDR",
                    amount=-daily_interest # Representing positive Bank ledger entry
                ))
                
    elif event_name == "BILL_INSTALLMENT":
        # Monthly billing cycle: Clear accrued interest receivable and bill it into the DEFAULT cash balance
        accrued = account.balances.get("ACCRUED_INTEREST_RECEIVABLE", 0)
        
        # We charge the accrued interest to DEFAULT, moving it to outstanding billed amount
        if accrued > 0:
            # Clear receivable address (Credit)
            legs.append(PostingLeg(
                account_id=account.id,
                address="ACCRUED_INTEREST_RECEIVABLE",
                asset="IDR",
                amount=-accrued
            ))
            # Increase principal/cash debt address (Debit - negative impact)
            legs.append(PostingLeg(
                account_id=account.id,
                address="DEFAULT",
                asset="IDR",
                amount=-accrued
            ))
            
    return legs
`,
    prePostingHook: (posting: Posting, account: Account) => {
      const proposedImpact = posting.legs
        .filter(leg => leg.accountId === account.id && leg.address === 'DEFAULT')
        .reduce((sum, leg) => sum + leg.amount, 0);

      // Debit amounts are negative. We want to reject negative impacts (re-borrowing)
      if (proposedImpact < 0) {
        return {
          allowed: false,
          reason: `Payment rejected: Closed-end loan account. Additional cash withdrawals or debits are prohibited.`
        };
      }
      return { allowed: true };
    },
    scheduledEventHook: (eventName: string, account: Account, currentDate: string) => {
      const legs: PostingLeg[] = [];
      const defaultBalance = account.balances['DEFAULT'] || 0;
      const principalOwed = -defaultBalance; // Negative balances represent amount owed
      const rate = parseFloat(account.instanceParameters['interest_rate'] || '0.11');

      if (eventName === 'ACCRUE_INTEREST') {
        if (principalOwed > 0) {
          const dailyInterest = principalOwed * (rate / 365);
          if (dailyInterest >= 0.01) {
            legs.push({
              accountId: account.id,
              address: 'ACCRUED_INTEREST_RECEIVABLE',
              asset: 'IDR',
              amount: dailyInterest // Customer owes more interest
            });
            legs.push({
              accountId: INTERNAL_REVENUE_ACC,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: -dailyInterest // Representing income entry (Credit)
            });
          }
        }
      } else if (eventName === 'BILL_INSTALLMENT') {
        const accrued = account.balances['ACCRUED_INTEREST_RECEIVABLE'] || 0;
        if (accrued > 0) {
          legs.push({
            accountId: account.id,
            address: 'ACCRUED_INTEREST_RECEIVABLE',
            asset: 'IDR',
            amount: -accrued
          });
          legs.push({
            accountId: account.id,
            address: 'DEFAULT',
            asset: 'IDR',
            amount: -accrued // Adding interest due directly to outstanding balance
          });
        }
      }

      return legs;
    }
  },
  {
    id: 'credit_card',
    name: 'Credit Card Standard',
    version: '1.5.0',
    description: 'Retail revolving credit line with credit limit enforcement and daily interest accrual on unpaid balances.',
    parameters: [
      {
        name: 'credit_limit',
        displayName: 'Credit Limit (IDR)',
        type: 'INTEGER',
        defaultValue: '15000000',
        description: 'Maximum revolving credit limit.'
      },
      {
        name: 'interest_rate',
        displayName: 'Outstanding Interest Rate (p.a.)',
        type: 'DECIMAL',
        defaultValue: '0.22',
        description: 'Annual interest rate on revolving debt balances (e.g. 0.22 for 22%).'
      },
      {
        name: 'monthly_annual_fee',
        displayName: 'Annual Card Fee (IDR)',
        type: 'INTEGER',
        defaultValue: '300000',
        description: 'Annual card membership fee billed monthly.'
      }
    ],
    code: `
# Thought Machine Vault Core Smart Contract Template
# Product: Credit Card Standard

api_version = "3.1.0"
display_name = "Credit Card"
description = "Retail revolving credit line with rigid credit limits"

@requires(parameters=True, balances="latest")
def pre_posting_hook(posting, account, global_parameters):
    default_balance = account.balances.get("DEFAULT", 0) # Usually negative when used
    limit = int(account.parameters.get("credit_limit", 15000000))
    
    proposed_impact = sum(leg.amount for leg in posting.legs if leg.account_id == account.id and leg.address == "DEFAULT")
    
    # Current debt is negative default_balance.
    # Total debt must not exceed limit. E.g. default_balance + impact >= -limit
    if default_balance + proposed_impact < -limit:
        return Rejected("Transaction declined: Credit limit exceeded")
        
    return Accepted()

@requires(parameters=True, balances="latest")
def scheduled_event_hook(event_name, account, current_date, all_accounts):
    legs = []
    default_balance = account.balances.get("DEFAULT", 0)
    rate = float(account.parameters.get("interest_rate", 0.22))
    
    # Debt is negative balance
    if event_name == "ACCRUE_INTEREST":
        if default_balance < 0:
            outstanding_debt = -default_balance
            daily_interest = outstanding_debt * (rate / 365)
            if daily_interest > 0.01:
                # Add interest directly to the debt address DEFAULT, bank earns revenue
                legs.append(PostingLeg(
                    account_id=account.id,
                    address="DEFAULT",
                    asset="IDR",
                    amount=-daily_interest # Increase debt
                ))
                legs.append(PostingLeg(
                    account_id="INTERNAL-REVENUE",
                    address="DEFAULT",
                    asset="IDR",
                    amount=daily_interest # Credit revenue
                ))
                
    elif event_name == "CHARGE_ANNUAL_FEE":
        # Charge monthly share of annual fee (annual fee / 12)
        annual_fee = int(account.parameters.get("monthly_annual_fee", 300000))
        monthly_fee = annual_fee / 12
        
        legs.append(PostingLeg(
            account_id=account.id,
            address="DEFAULT",
            asset="IDR",
            amount=-monthly_fee
        ))
        legs.append(PostingLeg(
            account_id="INTERNAL-REVENUE",
            address="DEFAULT",
            asset="IDR",
            amount=monthly_fee
        ))
        
    return legs
`,
    prePostingHook: (posting: Posting, account: Account) => {
      const defaultBalance = account.balances['DEFAULT'] || 0;
      const limit = parseInt(account.instanceParameters['credit_limit'] || '15000000', 10);
      const proposedImpact = posting.legs
        .filter(leg => leg.accountId === account.id && leg.address === 'DEFAULT')
        .reduce((sum, leg) => sum + leg.amount, 0);

      if (defaultBalance + proposedImpact < -limit) {
        const availableLimit = limit + defaultBalance;
        return {
          allowed: false,
          reason: `Transaction declined: Insufficient credit limit. Available limit: Rp${availableLimit.toLocaleString('id-ID')}, attempted charge: Rp${Math.abs(proposedImpact).toLocaleString('id-ID')}`
        };
      }
      return { allowed: true };
    },
    scheduledEventHook: (eventName: string, account: Account, currentDate: string) => {
      const legs: PostingLeg[] = [];
      const defaultBalance = account.balances['DEFAULT'] || 0;
      const rate = parseFloat(account.instanceParameters['interest_rate'] || '0.22');

      if (eventName === 'ACCRUE_INTEREST') {
        if (defaultBalance < 0) {
          const outstandingDebt = -defaultBalance;
          const dailyInterest = outstandingDebt * (rate / 365);
          if (dailyInterest >= 0.01) {
            legs.push({
              accountId: account.id,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: -dailyInterest
            });
            legs.push({
              accountId: INTERNAL_REVENUE_ACC,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: dailyInterest
            });
          }
        }
      } else if (eventName === 'CHARGE_ANNUAL_FEE') {
        const annualFee = parseInt(account.instanceParameters['monthly_annual_fee'] || '300000', 10);
        const monthlyFee = Math.round(annualFee / 12);
        if (monthlyFee > 0) {
          legs.push({
            accountId: account.id,
            address: 'DEFAULT',
            asset: 'IDR',
            amount: -monthlyFee
          });
          legs.push({
            accountId: INTERNAL_REVENUE_ACC,
            address: 'DEFAULT',
            asset: 'IDR',
            amount: monthlyFee
          });
        }
      }

      return legs;
    }
  },
  {
    id: 'current_account',
    name: 'Overdraft Checking (Commercial Giro)',
    version: '1.2.1',
    description: 'Commercial checking account equipped with overdraft facilities and daily penalizing interest on negative balances.',
    parameters: [
      {
        name: 'overdraft_limit',
        displayName: 'Overdraft Limit (IDR)',
        type: 'INTEGER',
        defaultValue: '3000000',
        description: 'Maximum allowable negative buffer balance.'
      },
      {
        name: 'overdraft_rate',
        displayName: 'Overdraft Interest Rate (p.a.)',
        type: 'DECIMAL',
        defaultValue: '0.15',
        description: 'Interest penalty rate applied on negative balances.'
      }
    ],
    code: `
# Thought Machine Vault Core Smart Contract Template
# Product: Overdraft Checking (Giro Account)

api_version = "3.1.0"
display_name = "Checking Account"
description = "Overdraft checking account with penalizing negative balance fees"

@requires(parameters=True, balances="latest")
def pre_posting_hook(posting, account, global_parameters):
    default_balance = account.balances.get("DEFAULT", 0)
    overdraft_limit = int(account.parameters.get("overdraft_limit", 3000000))
    
    proposed_impact = sum(leg.amount for leg in posting.legs if leg.account_id == account.id and leg.address == "DEFAULT")
    
    if default_balance + proposed_impact < -overdraft_limit:
        return Rejected("Withdrawal rejected: Overdraft limit exceeded")
        
    return Accepted()

@requires(parameters=True, balances="latest")
def scheduled_event_hook(event_name, account, current_date, all_accounts):
    legs = []
    default_balance = account.balances.get("DEFAULT", 0)
    overdraft_rate = float(account.parameters.get("overdraft_rate", 0.15))
    
    # Overdraft usage accrues daily penalty
    if event_name == "ACCRUE_OVERDRAFT_FEE":
        if default_balance < 0:
            overdraft_portion = -default_balance
            daily_fee = overdraft_portion * (overdraft_rate / 365)
            if daily_fee > 0.01:
                legs.append(PostingLeg(
                    account_id=account.id,
                    address="DEFAULT",
                    asset="IDR",
                    amount=-daily_fee
                ))
                legs.append(PostingLeg(
                    account_id="INTERNAL-REVENUE",
                    address="DEFAULT",
                    asset="IDR",
                    amount=daily_fee
                ))
                
    return legs
`,
    prePostingHook: (posting: Posting, account: Account) => {
      const defaultBalance = account.balances['DEFAULT'] || 0;
      const limit = parseInt(account.instanceParameters['overdraft_limit'] || '3000000', 10);
      const proposedImpact = posting.legs
        .filter(leg => leg.accountId === account.id && leg.address === 'DEFAULT')
        .reduce((sum, leg) => sum + leg.amount, 0);

      if (defaultBalance + proposedImpact < -limit) {
        const availableBuffer = limit + defaultBalance;
        return {
          allowed: false,
          reason: `Transaction declined: Overdraft limit exceeded. Remaining buffer: Rp${availableBuffer.toLocaleString('id-ID')}`
        };
      }
      return { allowed: true };
    },
    scheduledEventHook: (eventName: string, account: Account, currentDate: string) => {
      const legs: PostingLeg[] = [];
      const defaultBalance = account.balances['DEFAULT'] || 0;
      const rate = parseFloat(account.instanceParameters['overdraft_rate'] || '0.15');

      if (eventName === 'ACCRUE_OVERDRAFT_FEE' || eventName === 'ACCRUE_INTEREST') {
        if (defaultBalance < 0) {
          const overdraftAmount = -defaultBalance;
          const dailyFee = overdraftAmount * (rate / 365);
          if (dailyFee >= 0.01) {
            legs.push({
              accountId: account.id,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: -dailyFee
            });
            legs.push({
              accountId: INTERNAL_REVENUE_ACC,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: dailyFee
            });
          }
        }
      }

      return legs;
    }
  },
  {
    id: 'trade_finance_lc',
    name: 'Trade Finance (Letter of Credit & Bank Guarantee)',
    version: '1.0.0',
    description: 'International Trade Finance facility supporting Letter of Credit (LC) issuance, Standby LCs, Performance Bonds, ring-fenced cash margin collateral, and document presentation drawing.',
    parameters: [
      {
        name: 'facility_limit',
        displayName: 'Trade Facility Credit Limit (IDR)',
        type: 'INTEGER',
        defaultValue: '1000000000',
        description: 'Maximum credit ceiling for issued LCs and guarantees.'
      },
      {
        name: 'margin_requirement_pct',
        displayName: 'Cash Margin Collateral Requirement (%)',
        type: 'DECIMAL',
        defaultValue: '0.20',
        description: 'Percentage of LC amount ring-fenced in CASH_MARGIN collateral address (e.g. 0.20 for 20%).'
      },
      {
        name: 'issuance_fee_rate',
        displayName: 'Issuance & Commission Fee Rate (%)',
        type: 'DECIMAL',
        defaultValue: '0.015',
        description: 'Upfront / Annual issuance fee rate (e.g. 0.015 for 1.5%).'
      }
    ],
    code: `
# Thought Machine Vault Core Smart Contract Template
# Product: Letter of Credit (LC) & Bank Guarantee Trade Facility

api_version = "3.1.0"
display_name = "Trade Finance LC & Guarantee"
description = "Manages import/export LCs, cash margin retention, and document drawings"

@requires(parameters=True, balances="latest")
def pre_posting_hook(posting, account, global_parameters):
    facility_limit = int(account.parameters.get("facility_limit", 1000000000))
    current_lc_outstanding = abs(account.balances.get("LC_OUTSTANDING", 0))
    
    # Calculate proposed change to LC_OUTSTANDING address
    proposed_lc_change = sum(
        abs(leg.amount) for leg in posting.legs 
        if leg.account_id == account.id and leg.address == "LC_OUTSTANDING" and leg.amount < 0
    )
    
    if current_lc_outstanding + proposed_lc_change > facility_limit:
        return Rejected("Trade Finance issuance declined: Exceeds approved trade facility limit of Rp" + str(facility_limit))
        
    return Accepted()

@requires(parameters=True, balances="latest")
def scheduled_event_hook(event_name, account, current_date, all_accounts):
    legs = []
    lc_outstanding = abs(account.balances.get("LC_OUTSTANDING", 0))
    fee_rate = float(account.parameters.get("issuance_fee_rate", 0.015))
    
    if event_name in ["CHARGE_TRADE_COMMISSION", "CHARGE_FEES"]:
        if lc_outstanding > 0:
            # Charge quarterly/monthly trade facility commitment fee
            monthly_commission = lc_outstanding * (fee_rate / 12)
            if monthly_commission >= 1.0:
                legs.append(PostingLeg(
                    account_id=account.id,
                    address="DEFAULT",
                    asset="IDR",
                    amount=-monthly_commission
                ))
                legs.append(PostingLeg(
                    account_id="INTERNAL-REVENUE",
                    address="DEFAULT",
                    asset="IDR",
                    amount=monthly_commission
                ))
    return legs
`,
    prePostingHook: (posting: Posting, account: Account) => {
      const limit = parseInt(account.instanceParameters['facility_limit'] || '1000000000', 10);
      const lcOutstanding = Math.abs(account.balances['LC_OUTSTANDING'] || 0);

      // Sum new proposed LC drawings or issuance commitments
      const newLcAdditions = posting.legs
        .filter(leg => leg.accountId === account.id && leg.address === 'LC_OUTSTANDING' && leg.amount < 0)
        .reduce((sum, leg) => sum + Math.abs(leg.amount), 0);

      if (lcOutstanding + newLcAdditions > limit) {
        return {
          allowed: false,
          reason: `Trade issuance rejected: Total LC exposure (Rp${(lcOutstanding + newLcAdditions).toLocaleString('id-ID')}) exceeds facility limit (Rp${limit.toLocaleString('id-ID')}).`
        };
      }
      return { allowed: true };
    },
    scheduledEventHook: (eventName: string, account: Account) => {
      const legs: PostingLeg[] = [];
      const lcOutstanding = Math.abs(account.balances['LC_OUTSTANDING'] || 0);
      const feeRate = parseFloat(account.instanceParameters['issuance_fee_rate'] || '0.015');

      if (eventName === 'CHARGE_TRADE_COMMISSION' || eventName === 'CHARGE_FEES') {
        if (lcOutstanding > 0) {
          const monthlyFee = lcOutstanding * (feeRate / 12);
          if (monthlyFee >= 1) {
            legs.push({
              accountId: account.id,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: -monthlyFee
            });
            legs.push({
              accountId: INTERNAL_REVENUE_ACC,
              address: 'DEFAULT',
              asset: 'IDR',
              amount: monthlyFee
            });
          }
        }
      }
      return legs;
    }
  }
];
