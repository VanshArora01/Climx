export interface Project {
  _id?: string;
  id?: string;
  name?: string;
  title?: string;
  location: {
    type?: "Point";
    coordinates?: [number, number];
    lat?: number;
    lng?: number;
    city?: string;
    state?: string;
  };
  hazardType?: "Flood" | "Heat" | "Storm" | "slr" | "flood" | "heat" | "storm";
  infraType?: string;
  riskScore?: number;
  riskLevel?: "High" | "Medium" | "Low";
  projectCost?: number;
  budget?: number;
  aiRecommendations?: [
    {
      recommendation: string;
      costEstimate: string;
      expectedSavings: string;
    }
  ];
  year?: number;
  status?: "Active" | "Completed" | "Pending" | "idle" | "processing" | "completed";
  reportStatus?: "idle" | "generating" | "completed" | "failed";
  reportPath?: string;
  userEmail?: string;
  kimiReport?: string;
  expectedAnnualLoss?: number;
  hazard_score?: number;
  exposure_score?: number;
  vulnerability_score?: number;
  hazard_details?: {
    flood_depth_meters: number;
    rainfall_mm: number;
    river_discharge_index: number;
  };
  asset_details?: {
    traffic_level: string;
    material: string;
    drainage_quality: string;
    age_years: number;
    elevation_meters: number;
  };
  createdAt?: string;
}

export interface SimulationResult {
  _id?: string;
  id?: string;
  projectId?: string;
  scenarioYear?: number;
  hazardType?: string;
  budget?: number;
  riskScore?: number;
  overallRiskScore?: number;
  expectedAnnualLoss?: number;
  roiPercent?: number;
  recommendations?: string[];
  topAssets?: { name: string; risk: number }[];
  status?: string;
  createdAt?: Date | string;
}


export interface StatsData {
  projectsMonitored: number;
  riskAlerts: number;
  expectedAnnualLoss: number;
  activeSimulations: number;
  activeSimulationNames?: string[];
  trends: {
    projectsTrend: string;
    riskTrend: string;
    lossTrend: string;
    simulationsTrend: string;
  };
}
