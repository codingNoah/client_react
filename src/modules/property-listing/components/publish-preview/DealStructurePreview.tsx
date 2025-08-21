import { PreviewSection } from "./PreviewSection";
import TitlePreview from "./TitlePreview";

const liens = [
  {
    type: "HOA",
    amount: "$1,200",
    monthlyPayment: "$100",
    maturityDate: "08/15/2026",
  },
  {
    type: "Hard Money",
    amount: "$15,000",
    monthlyPayment: "$350",
    maturityDate: "08/15/2027",
  },
  {
    type: "HVAC",
    amount: "$4,500",
    monthlyPayment: "$125",
    maturityDate: "08/15/2028",
  },
];

export function DealStructurePreview() {
  return (
    <div className="space-y-6">
      <div>
        <TitlePreview title="Contract Details" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          <PreviewSection title="Contract Price" value="$325,000" />
          <PreviewSection title="Listing Price" value="$349,000" />
          <PreviewSection title="Buy It Now Price" value="$355,000" />
          <PreviewSection title="Minimum Offers Price" value="$310,000" />
          <PreviewSection title="Assignment Fee" value="$7,500" />
          <PreviewSection title="Cash to Seller" value="$25,000" />
          <PreviewSection title="MLS Agent Commission" value="$10,000" />
          <PreviewSection title="Total Entry Fe" value="$12,000" />
        </div>
      </div>
      <div>
        <TitlePreview title="Bank Loan Information" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          <PreviewSection title="Loan Balance" value="$210,000" />
          <PreviewSection title="Loan Type" value="Conventional" />
          <PreviewSection title="Loan Maturity Date" value="08/15/2035" />
          <PreviewSection title="Loan Interest Rate" value="4.25%" />
          <PreviewSection title="Arrears" value="$1,200" />
          <PreviewSection title="Lender Name" value="First National Bank" />
        </div>
      </div>
      <div>
        <TitlePreview title="Principal / Interest / Taxes / Insurance (P.I.T.I.):" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          <PreviewSection title="Principal" value="$1,050" />
          <PreviewSection title="Interest Amount" value="$750" />
          <PreviewSection title="Private Mortgage Insurance" value="$65" />
          <PreviewSection title="Taxes" value="$300" />
          <PreviewSection title="Insurance" value="$120" />
          <PreviewSection title="Escrow" value="$485" />
          <PreviewSection title="P.I.T.I. Total" value="$2,270" />
        </div>
      </div>
      <div>
        <TitlePreview title="Seller Finance" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          <PreviewSection title="Loan Amount" value="$50,000" />
          <PreviewSection title="Loan Duration" value="10 years" />
          <PreviewSection title="Monthly Payment" value="$600" />
          <PreviewSection title="Balloon Amount" value="$15,000" />
          <PreviewSection title="Balloon Due Date" value="08/15/2030" />
          <PreviewSection title="Interest Rate" value="5.5%" />
          <PreviewSection title="Amortization" value="20 years" />
          <PreviewSection
            title="Seller Carry Terms"
            value="Flexible monthly payments with early payoff option"
          />
        </div>
      </div>
      <div className="space-y-4">
        <TitlePreview title="Liens" />
        {liens.map((lien, index) => (
          <div
            key={index}
            className="bg-muted flex items-start gap-2 rounded-lg border p-4"
          >
            <span>{index + 1}.</span>

            <div className="grid w-full grid-cols-2 gap-x-2 gap-y-6 lg:grid-cols-4">
              <PreviewSection title="Lien Type" value={lien.type} />
              <PreviewSection title="Amount" value={lien.amount} />
              <PreviewSection
                title="Monthly Payment"
                value={lien.monthlyPayment}
              />
              <PreviewSection title="Maturity Date" value={lien.maturityDate} />
            </div>
          </div>
        ))}
      </div>
      <div>
        <TitlePreview title="HOA Monthly" />
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2 lg:grid-cols-4">
          <PreviewSection title="HOA Amount" value="$100" />
          <PreviewSection title="HOA Head" value="John Smith" />
          <PreviewSection
            title="HOA Name"
            value="Willow Creek Community Association"
          />
        </div>
      </div>
    </div>
  );
}
