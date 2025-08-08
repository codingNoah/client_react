import React from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PropertyCardProps {
  title: string;
  value: number;
  chartData: Array<{ value: number; date: string }>;
  color: string;
  showTooltip?: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
        <p className="text-sm font-medium text-gray-700">{`Date: ${label}`}</p>
        <p className="text-sm text-gray-600">
          <span className="font-medium" style={{ color: payload[0].color }}>
            Value: {payload[0].value}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export function PropertyChartCard({
  title,
  value,
  chartData,
  color,
  showTooltip = false,
}: PropertyCardProps) {
  return (
    <Card className="p-2 shadow-none">
      <CardContent className="p-2">
        <div
          className={`flex ${showTooltip ? "items-start" : "items-center"} h-full justify-between`}
        >
          <div className={showTooltip ? "flex-1" : ""}>
            <CardTitle
              className={`text-muted-foreground font-medium ${
                showTooltip ? "mb-4 text-lg" : "mb-2 text-sm"
              }`}
            >
              {title}
            </CardTitle>
            <div
              className={`font-bold ${showTooltip ? "text-6xl" : "text-2xl"}`}
            >
              {value}
            </div>
          </div>
          <div className={`${showTooltip ? "ml-8 h-32 flex-1" : "h-12 w-20"}`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
              >
                <defs>
                  <linearGradient
                    id={`gradient-${color}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={color} stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={2}
                  strokeDasharray={showTooltip ? "5,5" : "3,3"}
                  fill={`url(#gradient-${color})`}
                  dot={false}
                  activeDot={{
                    r: 4,
                    fill: color,
                    stroke: "white",
                    strokeWidth: 2,
                  }}
                />
                {showTooltip && (
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{
                      stroke: color,
                      strokeWidth: 1,
                      strokeDasharray: "3,3",
                    }}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
