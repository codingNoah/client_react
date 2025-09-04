import type { TDealStructure } from "../../lib/dealStructureType";
import { PreviewSection } from "./PreviewSection";
import TitlePreview from "./TitlePreview";
import DealStructureBadges from "@/components/shared/DealStructureBadges";

function na(value: any): string {
  if (value === null || value === undefined || value === "") return "N/A";
  return String(value);
}

function formatUSD(value: any, opts: { fraction?: boolean } = {}): string {
  if (value === null || value === undefined || value === "") return "N/A";
  const n = Number(value);
  if (isNaN(n)) return "N/A";
  const hasFraction = opts.fraction ?? Math.round(n) !== n;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(n);
}

function formatPercent(value: any): string {
  if (value === null || value === undefined || value === "") return "N/A";
  const n = Number(value);
  if (isNaN(n)) return "N/A";
  return `${n}%`;
}

function formatDate(value: any): string {
  if (!value) return "N/A";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

function formatDurationMonths(months?: string | number): string {
  if (!months && months !== 0) return "N/A";
  const n = Number(months);
  if (isNaN(n)) return "N/A";
  if (n % 12 === 0) return `${n / 12} Years`;
  if (n < 12) return `${n} Months`;
  const years = Math.floor(n / 12);
  const rem = n % 12;
  return `${years} Yr ${rem} Mo`;
}

function combineSplit(perc?: number, amt?: number) {
  const p = perc !== undefined && perc !== null ? `${perc}%` : null;
  const a = amt !== undefined && amt !== null ? formatUSD(amt) : null;
  if (!p && !a) return "N/A";
  if (p && a) return `${p} (${a})`;
  return p || a || "N/A";
}

export function DealStructurePreview({
  dealStructure,
}: {
  dealStructure?: TDealStructure | null;
}) {
  if (!dealStructure) {
    return (
      <div className="text-muted-foreground text-sm">
        No deal structure data
      </div>
    );
  }
  const isCash = dealStructure.dealType === "cash";
  const isCreative = dealStructure.dealType === "creative";
  const creative = dealStructure.creativeStructure; // subject_to | seller_finance | hybrid
  const showBank =
    isCreative && (creative === "subject_to" || creative === "hybrid");
  const showSellerFinance =
    isCreative && (creative === "seller_finance" || creative === "hybrid");
  const bank = dealStructure.bankLoanInfo;
  const piti = bank?.piti;
  const escrowShort = piti?.escrowShortage;

  return (
    <div className="space-y-8">
      <DealStructureBadges
        dealType={dealStructure.dealType as any}
        creativeStructure={dealStructure.creativeStructure as any}
      />

      <div>
        <TitlePreview title="Contract Details" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {isCreative && (
            <PreviewSection
              title="Contract Price"
              value={formatUSD(dealStructure.contractPrice)}
            />
          )}
          <PreviewSection
            title="Listing Price"
            value={formatUSD(dealStructure.listingPrice)}
          />
          <PreviewSection
            title="Buy It Now Price"
            value={formatUSD(dealStructure.buyItNowPrice)}
          />
          <PreviewSection
            title="Minimum Offers Price"
            value={formatUSD(dealStructure.minOffersPrice)}
          />
          {isCreative && (
            <>
              <PreviewSection
                title="Assignment Fee"
                value={formatUSD(dealStructure.assignmentFee)}
              />
              <PreviewSection
                title="Cash to Seller"
                value={formatUSD(dealStructure.cashToSeller)}
              />
              <PreviewSection
                title="MLS Agent Commission"
                value={formatUSD(dealStructure.agentCommission)}
              />
              <PreviewSection
                title="Total Entry Fee"
                value={formatUSD(dealStructure.totalEntryFee)}
              />
            </>
          )}
          {isCash && (
            <>
              <PreviewSection
                title="Wholesale Contract Amt"
                value={formatUSD(dealStructure.wholesaleContractAmt)}
              />
              <PreviewSection
                title="Repair Value"
                value={formatUSD(dealStructure.repairValue)}
              />
              <PreviewSection
                title="Inspection Period"
                value={
                  dealStructure.inspectionPeriodDays
                    ? `${dealStructure.inspectionPeriodDays} Days`
                    : "N/A"
                }
              />
            </>
          )}
        </div>
      </div>

      {showBank && (
        <div className="space-y-6">
          <div>
            <TitlePreview title="Bank Loan Information" />
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
              <PreviewSection
                title="Loan Balance"
                value={formatUSD(bank?.loanBalance)}
              />
              <PreviewSection title="Loan Type" value={na(bank?.loanType)} />
              <PreviewSection
                title="Loan Maturity Date"
                value={formatDate(bank?.loanMaturityDate)}
              />
              <PreviewSection
                title="Loan Interest Rate"
                value={formatPercent(bank?.loanInterestRate)}
              />
              <PreviewSection
                title="Arrears"
                value={formatUSD(bank?.arrears)}
              />
              <PreviewSection
                title="Lender Name"
                value={na(bank?.lenderBankName)}
              />
              <PreviewSection
                title="Arrears Obligation"
                value={
                  bank?.arrearsObligation
                    ? bank.arrearsObligation
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase())
                    : "N/A"
                }
              />
              {bank?.arrearsObligation === "split" && (
                <PreviewSection
                  title="Arrears Split"
                  value={
                    [
                      combineSplit(
                        bank.arrearsSplit?.sellerSharePercentage,
                        bank.arrearsSplit?.sellerShareAmount,
                      ) &&
                        `Seller: ${combineSplit(
                          bank.arrearsSplit?.sellerSharePercentage,
                          bank.arrearsSplit?.sellerShareAmount,
                        )}`,
                      combineSplit(
                        bank.arrearsSplit?.buyerSharePercentage,
                        bank.arrearsSplit?.buyerShareAmount,
                      ) &&
                        `Buyer: ${combineSplit(
                          bank.arrearsSplit?.buyerSharePercentage,
                          bank.arrearsSplit?.buyerShareAmount,
                        )}`,
                      combineSplit(
                        bank.arrearsSplit?.wholesalerSharePercentage,
                        bank.arrearsSplit?.wholesalerShareAmount,
                      ) &&
                        `Wholesaler: ${combineSplit(
                          bank.arrearsSplit?.wholesalerSharePercentage,
                          bank.arrearsSplit?.wholesalerShareAmount,
                        )}`,
                    ]
                      .filter(Boolean)
                      .join(" | ") || "N/A"
                  }
                />
              )}
            </div>
          </div>

          {piti && (
            <div>
              <TitlePreview title="Principal / Interest / Taxes / Insurance (P.I.T.I.)" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
                <PreviewSection
                  title="Principal"
                  value={formatUSD(piti.principal)}
                />
                <PreviewSection
                  title="Interest"
                  value={formatUSD(piti.interest)}
                />
                <PreviewSection
                  title="Private Mortgage Insurance"
                  value={formatUSD(piti.pmi)}
                />
                <PreviewSection title="Taxes" value={formatUSD(piti.taxes)} />
                <PreviewSection
                  title="Insurance"
                  value={formatUSD(piti.insurance)}
                />
                <PreviewSection title="Escrow" value={formatUSD(piti.escrow)} />
                <PreviewSection
                  title="P.I.T.I. Total"
                  value={formatUSD(piti.pitiTotal)}
                />
                {escrowShort && (
                  <PreviewSection
                    title="Escrow Shortage"
                    value={
                      [
                        escrowShort.monthlyEscrowShortage != null &&
                          `Monthly: ${formatUSD(escrowShort.monthlyEscrowShortage)}`,
                        escrowShort.totalEscrowShortage != null &&
                          `Total: ${formatUSD(escrowShort.totalEscrowShortage)}`,
                      ]
                        .filter(Boolean)
                        .join(" | ") || "N/A"
                    }
                  />
                )}
              </div>
            </div>
          )}

          {(bank?.secondPositionLoan || bank?.thirdPositionLoan) && (
            <div>
              <TitlePreview title="Additional Position Loans" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
                {bank?.secondPositionLoan && (
                  <>
                    <PreviewSection
                      title="2nd Position Loan Amount"
                      value={formatUSD(bank.secondPositionLoan.loanAmount)}
                    />
                    <PreviewSection
                      title="2nd Position Principal"
                      value={formatUSD(bank.secondPositionLoan.principal)}
                    />
                    <PreviewSection
                      title="2nd Position Interest Amt"
                      value={formatUSD(bank.secondPositionLoan.interestAmount)}
                    />
                    <PreviewSection
                      title="2nd Position Interest Rate"
                      value={formatPercent(
                        bank.secondPositionLoan.interestRate,
                      )}
                    />
                  </>
                )}
                {bank?.thirdPositionLoan && (
                  <>
                    <PreviewSection
                      title="3rd Position Loan Amount"
                      value={formatUSD(bank.thirdPositionLoan.loanAmount)}
                    />
                    <PreviewSection
                      title="3rd Position Principal"
                      value={formatUSD(bank.thirdPositionLoan.principal)}
                    />
                    <PreviewSection
                      title="3rd Position Interest Amt"
                      value={formatUSD(bank.thirdPositionLoan.interestAmount)}
                    />
                    <PreviewSection
                      title="3rd Position Interest Rate"
                      value={formatPercent(bank.thirdPositionLoan.interestRate)}
                    />
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {showSellerFinance && dealStructure.sellerFinance && (
        <div>
          <TitlePreview title="Seller Finance" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
            <PreviewSection
              title="Loan Amount"
              value={formatUSD(dealStructure.sellerFinance.loanAmount)}
            />
            <PreviewSection
              title="Loan Duration"
              value={formatDurationMonths(
                dealStructure.sellerFinance.loanDurationMonths,
              )}
            />
            <PreviewSection
              title="Monthly Payment"
              value={formatUSD(dealStructure.sellerFinance.monthlyPayment)}
            />
            <PreviewSection
              title="Balloon Amount"
              value={formatUSD(dealStructure.sellerFinance.balloonAmount)}
            />
            <PreviewSection
              title="Balloon Due Date"
              value={formatDate(dealStructure.sellerFinance.balloonDueDate)}
            />
            <PreviewSection
              title="Interest Rate"
              value={formatPercent(dealStructure.sellerFinance.interestRate)}
            />
            <PreviewSection
              title="Amortization"
              value={na(dealStructure.sellerFinance.amortization)}
            />
            <PreviewSection
              title="Seller Carry Terms"
              value={na(dealStructure.sellerFinance.sellerCarryTerms)}
            />
          </div>
        </div>
      )}

      <div className="space-y-4">
        <TitlePreview title="Liens" />
        {dealStructure?.liens && dealStructure.liens.length > 0 ? (
          dealStructure.liens.map((l, index) => {
            const lienType =
              l.category === "Other" ? l.customTypeName : l.category;
            return (
              <div
                key={l.uniqueId || index}
                className="bg-muted flex items-start gap-2 rounded-lg border p-4"
              >
                <span>{index + 1}.</span>
                <div className="grid w-full grid-cols-2 gap-x-2 gap-y-6 lg:grid-cols-4">
                  <PreviewSection title="Lien Type" value={na(lienType)} />
                  <PreviewSection
                    title="Amount"
                    value={formatUSD(l.loanAmount)}
                  />
                  <PreviewSection
                    title="Monthly Payment"
                    value={formatUSD(l.monthlyPayment)}
                  />
                  <PreviewSection
                    title="Maturity Date"
                    value={formatDate(l.maturityDate)}
                  />
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-muted-foreground text-sm">No Liens</div>
        )}
      </div>

      <div>
        <TitlePreview title="HOA Monthly" />
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2 lg:grid-cols-4">
          <PreviewSection
            title="HOA Amount"
            value={formatUSD(dealStructure.hoaAmountMonthly)}
          />
          <PreviewSection title="HOA Head" value={na(dealStructure.hoaHead)} />
          <PreviewSection title="HOA Name" value={na(dealStructure.hoaName)} />
        </div>
      </div>
    </div>
  );
}
