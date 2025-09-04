import type { ReactNode } from 'react'
import { DollarSign, Receipt, FileText, Info, Building2, Banknote, Percent, Landmark } from 'lucide-react'
import type { TDealStructure } from '@/modules/property-listing/lib/dealStructureType'

export type DealFieldItem = {
  label: string
  binding: string
  value: any
  icon: ReactNode
  weight?: '600' | '700' | '500'
}

const ICONS: Record<string, ReactNode> = {
  listingPrice: <DollarSign className="h-4 w-4" />,
  contractPrice: <DollarSign className="h-4 w-4" />,
  assignmentFee: <Receipt className="h-4 w-4" />,
  cashToSeller: <Banknote className="h-4 w-4" />,
  agentCommission: <Percent className="h-4 w-4" />,
  totalEntryFee: <DollarSign className="h-4 w-4" />,
  buyItNowPrice: <DollarSign className="h-4 w-4" />,
  minOffersPrice: <DollarSign className="h-4 w-4" />,
  wholesaleContractAmt: <DollarSign className="h-4 w-4" />,
  repairValue: <Building2 className="h-4 w-4" />,
  inspectionPeriodDays: <Info className="h-4 w-4" />,
  hoaAmountMonthly: <DollarSign className="h-4 w-4" />,
  hoaHead: <Landmark className="h-4 w-4" />,
  hoaName: <Landmark className="h-4 w-4" />,
}

const CURRENCY_KEYS = new Set<string>([
  'listingPrice','contractPrice','assignmentFee','cashToSeller','agentCommission','totalEntryFee',
  'buyItNowPrice','minOffersPrice','wholesaleContractAmt','repairValue','hoaAmountMonthly',
  'loanBalance','arrears','pitiTotal','principal','interest','taxes','insurance','escrow','pmi',
  'loanAmount','monthlyPayment','balloonAmount'
])

const PERCENT_KEYS = new Set<string>(['interestRate'])

const nfUsd = new Intl.NumberFormat('en-US',{ style:'currency', currency:'USD', maximumFractionDigits:0 })

function fmt(key: string, val: any): string | undefined {
  if (val === null || val === undefined || val === '') return undefined
  if (typeof val === 'number' && CURRENCY_KEYS.has(key)) return nfUsd.format(val)
  if (typeof val === 'number' && PERCENT_KEYS.has(key)) return `${val}%`
  if (Array.isArray(val)) return val.filter(Boolean).join(', ')
  return String(val)
}

export function buildDealStructureItems(deal?: TDealStructure | null): DealFieldItem[] {
  if (!deal) return []
  const items: DealFieldItem[] = []
  const push = (label: string, keyPath: string[], iconKey?: string, weight?: DealFieldItem['weight']) => {
    let cur: any = deal
    for (const k of keyPath) { cur = cur?.[k] }
    const key = keyPath[keyPath.length-1]
    const display = fmt(key, cur)
    if (display === undefined) return
    const binding = `property.dealStructure.${keyPath.join('.')}`
    items.push({ label, binding, value: display, icon: ICONS[key] || ICONS[iconKey || ''] || <FileText className="h-4 w-4" />, weight })
  }

  // Top-level common
  push('Listing Price', ['listingPrice'], 'listingPrice', '700')
  push('Buy It Now Price', ['buyItNowPrice'], 'buyItNowPrice', '700')
  push('Minimum Offers Price', ['minOffersPrice'], 'minOffersPrice', '700')
  push('Wholesale Contract Amount', ['wholesaleContractAmt'], 'wholesaleContractAmt', '600')
  push('After Repair Value', ['repairValue'], 'repairValue', '600')
  push('Inspection Period (days)', ['inspectionPeriodDays'], 'inspectionPeriodDays', '500')

  // Contract details
  push('Contract Price', ['contractPrice'], 'contractPrice', '700')
  push('Assignment Fee', ['assignmentFee'], 'assignmentFee', '600')
  push('Cash To Seller', ['cashToSeller'], 'cashToSeller', '600')
  push('Agent Commission', ['agentCommission'], 'agentCommission', '600')
  push('Total Entry Fee', ['totalEntryFee'], 'totalEntryFee', '700')

  // HOA
  push('HOA Amount (Monthly)', ['hoaAmountMonthly'], 'hoaAmountMonthly', '500')
  push('HOA Head', ['hoaHead'], 'hoaHead', '500')
  push('HOA Name', ['hoaName'], 'hoaName', '500')

  // Bank Loan Info (creative)
  push('Loan Balance', ['bankLoanInfo','loanBalance'], 'loanBalance', '600')
  push('Loan Type', ['bankLoanInfo','loanType'], 'loanType', '500')
  push('Loan Maturity Date', ['bankLoanInfo','loanMaturityDate'], 'loanMaturityDate', '500')
  push('Interest Rate', ['bankLoanInfo','loanInterestRate'], 'interestRate', '500')
  push('Arrears', ['bankLoanInfo','arrears'], 'arrears', '500')
  push('Arrears Obligation', ['bankLoanInfo','arrearsObligation'], 'arrearsObligation', '500')
  push('Lender/Bank Name', ['bankLoanInfo','lenderBankName'], 'lenderBankName', '500')
  // PITI
  push('PITI Principal', ['bankLoanInfo','piti','principal'], 'principal', '500')
  push('PITI Interest', ['bankLoanInfo','piti','interest'], 'interest', '500')
  push('PITI Taxes', ['bankLoanInfo','piti','taxes'], 'taxes', '500')
  push('PITI Insurance', ['bankLoanInfo','piti','insurance'], 'insurance', '500')
  push('PITI Escrow', ['bankLoanInfo','piti','escrow'], 'escrow', '500')
  push('Private Mortgage Insurance', ['bankLoanInfo','piti','pmi'], 'pmi', '500')
  push('PITI Total', ['bankLoanInfo','piti','pitiTotal'], 'pitiTotal', '600')

  // Seller finance
  push('Loan Amount', ['sellerFinance','loanAmount'], 'loanAmount', '600')
  push('Loan Duration (months)', ['sellerFinance','loanDurationMonths'], 'loanDurationMonths', '500')
  push('Monthly Payment', ['sellerFinance','monthlyPayment'], 'monthlyPayment', '600')
  push('Balloon Amount', ['sellerFinance','balloonAmount'], 'balloonAmount', '500')
  push('Balloon Due Date', ['sellerFinance','balloonDueDate'], 'balloonDueDate', '500')
  push('Interest Rate', ['sellerFinance','interestRate'], 'interestRate', '500')
  push('Amortization', ['sellerFinance','amortization'], 'amortization', '500')
  push('Seller Carry Terms', ['sellerFinance','sellerCarryTerms'], 'sellerCarryTerms', '500')

  return items
}

