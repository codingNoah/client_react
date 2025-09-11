import React from 'react'
import { Doughnut, Bar } from 'react-chartjs-2'
import type { DemographicData } from "@/modules/property-listing/components/demographic"
import { 
  formatCurrency, 
  getBurdenChartData, 
  getBurdenChartOptions, 
  getIncomeChartData, 
  getIncomeChartOptions, 
  getUnemploymentGaugeData, 
  getUnemploymentGaugeOptions 
} from "@/modules/property-listing/components/demographic"

/**
 * Renders a home value card with median home value and owner cost burden chart
 */
export const renderHomeValueCard = (data: DemographicData) => {
  const ownerData = getBurdenChartData(data as any, true, false)
  const options = {
    ...getBurdenChartOptions(false) as any,
    animation: { duration: 0 },
    events: [],
    responsive: true,
    maintainAspectRatio: false,
  }
  return (
    <div className="rounded-2xl border border-[#ECEDF3] p-3 w-[640px] h-[360px] bg-white">
      <div className="text-[#121521] text-lg font-medium mb-2">Median Home Value</div>
      <div className="flex items-center gap-6">
        <div className="text-[#121521] text-xl font-medium">{formatCurrency((data as any).housing_data.costs.median_home_value)}</div>
        <div className="relative w-[160px] h-[160px]">
          <Doughnut data={ownerData as any} options={options as any} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-sm text-[#2c3e50]">
            Owner<br />
            {(data as any).housing_data.costs.owner_cost_burden}%
          </div>
        </div>
        <div className="text-green-600">↑ {((data as any).housing_data.costs.median_home_percentage_increase || 0).toFixed(1)}%</div>
      </div>
    </div>
  )
}

/**
 * Renders a rent card with median rent and renter cost burden chart
 */
export const renderRentCard = (data: DemographicData) => {
  const renterData = getBurdenChartData(data as any, false, false)
  const options = {
    ...getBurdenChartOptions(false) as any,
    animation: { duration: 0 },
    events: [],
    responsive: true,
    maintainAspectRatio: false,
  }
  return (
    <div className="rounded-2xl border border-[#ECEDF3] p-3 w-[640px] h-[360px] bg-white">
      <div className="text-[#121521] text-lg font-medium mb-2">Median Rent</div>
      <div className="flex items-center gap-6 justify-around">
        <div className="text-[#121521] text-xl font-medium">{formatCurrency((data as any).housing_data.costs.median_rent)}</div>
        <div className="relative w-[160px] h-[160px]">
          <Doughnut data={renterData as any} options={options as any} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-sm text-[#2c3e50]">
            Renter<br />
            {(data as any).housing_data.costs.renter_cost_burden}%
          </div>
        </div>
        <div className="text-green-600">↑ {((data as any).housing_data.costs.median_rent_percentage_increase || 0).toFixed(1)}%</div>
      </div>
    </div>
  )
}

/**
 * Renders an income distribution card with bar chart
 */
export const renderIncomeCard = (data: DemographicData) => {
  const incData = getIncomeChartData(data as any, false)
  const incOpts = getIncomeChartOptions(false)
  return (
    <div className="rounded-2xl border border-[#ECEDF3] p-3 w-[640px] h-[360px] bg-white">
      <div className="text-[#121521] text-lg font-medium mb-2">Income Distribution</div>
      <div className="h-[220px]"><Bar data={incData as any} options={incOpts as any} /></div>
    </div>
  )
}

/**
 * Renders an unemployment rate card with gauge chart
 */
export const renderUnemploymentCard = (data: DemographicData) => {
  const gData = getUnemploymentGaugeData(data as any, false)
  const gOpts = getUnemploymentGaugeOptions(false)
  return (
    <div className="rounded-2xl border border-[#ECEDF3] p-3 w-[640px] h-[360px] bg-white">
      <div className="text-[#121521] text-lg font-medium mb-2">Unemployment Rate</div>
      <div className="relative w-[320px] h-[200px] mx-auto">
        <Doughnut data={gData as any} options={gOpts as any} />
        <div className="absolute top-[65%] left-1/2 -translate-x-1/2 text-xl font-bold text-[#2c3e50]">{(data as any).economic_data.unemployment.rate}%</div>
        <div className="absolute top-[90%] left-1/2 -translate-x-1/2 text-sm text-[#6c757d]">Unemployment</div>
      </div>
    </div>
  )
}
