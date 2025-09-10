import { Card } from "@/components/ui/card";
import { PropertyChartCard } from "../components/chartCards";
import DefaultPropertyCard from "../components/DefaultPropertyCard";
import { PropertySectionWrapper } from "../components/WrapperPropertySection";
import {
  useGetMyPropertiesQuery,
  useGetMyPropertiesStatisticsQuery,
} from "@/redux/api/property/propertyApi";
import { useOutletContext } from "react-router";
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
    key: "draftCount",
  },
  {
    title: "Listed Properties",
    value: 20,
    chartData: listedPropertiesData,
    color: "#3B82F6", // blue-500
    key: "publishedCount",
  },
  {
    title: "Saved Properties",
    value: 2,
    chartData: savedPropertiesData,
    color: "#EF4444", // red-500
    key: "savedPropertyCount",
  },
  {
    title: "Draft Properties",
    value: 12,
    chartData: draftPropertiesData,
    color: "#F59E0B", // amber-500
    key: "sharedPropertyCount",
  },
];

interface CountObject {
  count: number;
}

export interface PropertyStatistics {
  draftCount: CountObject;
  publishedCount: CountObject;
  savedPropertyCount: CountObject;
  sharedPropertyCount: CountObject;
}
export default function PropertyBase() {
  const {
    data: responseData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetMyPropertiesQuery({
    status: "published",
    ownership: "mine",
  });
  const { statisticsData } = useOutletContext<{
    statisticsData: PropertyStatistics;
  }>();

  console.log("statisticsData", statisticsData);
  // const {
  //   data: responseDataStatistics,
  //   // isLoading,
  //   // isFetching,
  //   // isError,
  //   // error,
  //   // refetch,
  // } = useGetMyPropertiesStatisticsQuery();
  // const statisticsData = responseDataStatistics?.data || {
  //   draftCount: { count: 0 },
  //   publishedCount: { count: 0 },
  //   savedPropertyCount: { count: 0 },
  //   sharedPropertyCount: { count: 0 },
  // };
  // console.log("statisticsData", statisticsData);
  return (
    <div className="flex w-full flex-col gap-4">
      <Card className="p-4 shadow-none">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PropertyChartCard
            key={"Total Properties"}
            title={"Total Properties"}
            value={
              statisticsData.publishedCount.count +
              statisticsData.savedPropertyCount.count +
              statisticsData.draftCount.count
            }
            chartData={totalPropertiesData}
            color={"#10B981"}
          />
          <PropertyChartCard
            key={"Listed Properties"}
            title={"Listed Properties"}
            value={statisticsData.publishedCount.count}
            chartData={listedPropertiesData}
            color={"#3B82F6"}
          />
          <PropertyChartCard
            key={"Saved Properties"}
            title={"Saved Properties"}
            value={statisticsData.savedPropertyCount.count}
            chartData={savedPropertiesData}
            color={"#EF4444"}
          />
          <PropertyChartCard
            key={"Draft Properties"}
            title={"Draft Properties"}
            value={statisticsData.draftCount.count}
            chartData={draftPropertiesData}
            color={"#F59E0B"}
          />
        </div>
      </Card>
      <PropertySectionWrapper
        title="Listed Properties"
        viewAllLink="/properties"
      >
        {!(isLoading || isFetching) && responseData?.data?.length === 0 && (
          <>No Data</>
        )}
        {isLoading || isFetching ? (
          <div className="text-center">Loading...</div>
        ) : (
          responseData?.data?.map((p, index) => (
            <DefaultPropertyCard property={p.property} key={index} />
          ))
        )}
      </PropertySectionWrapper>
      <div className="flex flex-wrap gap-4 lg:flex-nowrap">
        {/* <PropertySectionWrapper title="Saved Properties" viewAllLink="/saved">
          <DefaultPropertyCard />
          <DefaultPropertyCard />
        </PropertySectionWrapper> */}
      </div>
    </div>
  );
}
