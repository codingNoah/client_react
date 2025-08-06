import { Card } from "@/components/ui/card";
import { PropertyChartCard } from "../components/chartCards";
import DefaultPropertyCard, {
  DefaultPropertyCardMobile,
} from "../components/DefaultPropertyCard";
import { PropertySectionWrapper } from "../components/WrapperPropertySection";
import { useMediaQuery } from "@/hooks/useMediaQuery";
const generateMockData = (
  points: number,
  baseValue: number,
  variance: number,
) => {
  return Array.from({ length: points }, (_, i) => ({
    value: Math.max(
      0,
      baseValue +
        Math.sin(i * 0.5) * variance +
        (Math.random() - 0.5) * variance * 0.5,
    ),
    date: `Day ${i + 1}`,
  }));
};
const totalPropertiesData = generateMockData(12, 10, 3);
const listedPropertiesData = generateMockData(12, 20, 5);
const savedPropertiesData = generateMockData(12, 2, 1);
const draftPropertiesData = generateMockData(12, 12, 4);

const cardConfigs = [
  {
    title: "Total Properties",
    value: 10,
    chartData: totalPropertiesData,
    color: "#10B981", // emerald-500
  },
  {
    title: "Listed Properties",
    value: 20,
    chartData: listedPropertiesData,
    color: "#3B82F6", // blue-500
  },
  {
    title: "Saved Properties",
    value: 2,
    chartData: savedPropertiesData,
    color: "#EF4444", // red-500
  },
  {
    title: "Draft Properties",
    value: 12,
    chartData: draftPropertiesData,
    color: "#F59E0B", // amber-500
  },
];
export default function PropertyBase() {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const propertyCard = isDesktop ? (
    <DefaultPropertyCard />
  ) : (
    <DefaultPropertyCardMobile />
  );
  return (
    <div className="flex w-full flex-col gap-4">
      <Card className="p-4 shadow-none">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cardConfigs.map((config) => (
            <PropertyChartCard
              key={config.title}
              title={config.title}
              value={config.value}
              chartData={config.chartData}
              color={config.color}
            />
          ))}
        </div>
      </Card>
      <PropertySectionWrapper
        title="Listed Properties"
        viewAllLink="/properties"
      >
        {propertyCard}
        {propertyCard}
        {propertyCard}
        {propertyCard}
      </PropertySectionWrapper>
      <div className="flex flex-wrap gap-4">
        <PropertySectionWrapper title="Saved Properties" viewAllLink="/saved">
          {propertyCard}
          {propertyCard}
        </PropertySectionWrapper>
        <PropertySectionWrapper
          title="Draft Properties"
          viewAllLink="/properties/drafts"
        >
          {propertyCard}
          {propertyCard}
        </PropertySectionWrapper>
      </div>
    </div>
  );
}
