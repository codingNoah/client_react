import AnimatedToggle from "./AnimatedToggle";

const creativeOptions = [
  { value: "subject_to", label: "Subject To" },
  { value: "hybrid", label: "Hybrid" },
  { value: "seller_finance", label: "Seller Finance" },
];

export default function DealTypeFilter({
  dealType,
  onDealTypeChange,
}: {
  dealType: string;
  onDealTypeChange: (value: string) => void;
}) {
  const isCreativeMode =
    dealType === "creative" ||
    creativeOptions.some((o) => o.value === dealType);

  const options = isCreativeMode
    ? [{ value: "cash", label: "Cash" }, ...creativeOptions]
    : [
        { value: "cash", label: "Cash" },
        { value: "creative", label: "Creative" },
      ];

  const handleChange = (val: string) => {
    if (val === "creative") {
      onDealTypeChange(creativeOptions[0].value); // default to first creative subtype
    } else {
      onDealTypeChange(val);
    }
  };

  return (
    <div>
      <AnimatedToggle
        options={options}
        value={dealType === "creative" ? creativeOptions[0].value : dealType}
        onChange={handleChange}
        className="h-9"
        itemClassName="h-7"
      />
    </div>
  );
}
