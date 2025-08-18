// Type definitions for demographic data
export interface GenderData {
  male: number;
  female: number;
}

export interface UnemploymentData {
  rate: number;
}

export interface IncomeDistribution {
  [key: string]: number;
}

export interface EconomicData {
  unemployment: UnemploymentData;
  income: {
    distribution: IncomeDistribution;
  };
}

export interface HousingCosts {
  median_home_value: number;
  median_rent: number;
  owner_cost_burden: number;
  renter_cost_burden: number;
  median_home_percentage_increase: number;
  median_rent_percentage_increase: number;
}

export interface HousingData {
  costs: HousingCosts;
}

export interface RaceDataItem {
  race: string;
  population: number;
  percentage: number;
}

export interface AgeDataItem {
  age: string;
  male: number;
  female: number;
}

export interface PopulationTrends {
  years: string[];
  population: number[];
  growth_rate: (number | null)[];
  acceleration: (number | null)[];
}

export interface DemographicData {
  total_population: number;
  male_population: number;
  female_population: number;
  gender_data: GenderData;
  economic_data: EconomicData;
  housing_data: HousingData;
  race_data: RaceDataItem[];
  age_data: AgeDataItem[];
  population_trends: PopulationTrends;
}

export interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  male: string;
  female: string;
  palette: string[];
}
