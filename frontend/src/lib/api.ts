// MongoDB Atlas API placeholder
// Replace these with actual API calls when backend is connected

import { mockProjects, statsData, mockSimulationResult } from "./mockData";
import type { Project, StatsData, SimulationResult } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
console.log('[API] Using Base URL:', API_BASE_URL);

export async function getProjects(userEmail?: string): Promise<Project[]> {
  const url = userEmail ? `${API_BASE_URL}/projects?userEmail=${encodeURIComponent(userEmail)}` : `${API_BASE_URL}/projects`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch projects');
  return response.json();
}

export async function getStats(userEmail?: string): Promise<StatsData> {
  const url = userEmail ? `${API_BASE_URL}/projects/stats?userEmail=${encodeURIComponent(userEmail)}` : `${API_BASE_URL}/projects/stats`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch stats');
  return response.json();
}

export async function runSimulation(params: {
  projectId: string;
  scenarioYear: number;
  hazardType: string;
  budget: number;
}): Promise<{ simulation_id: string; status: string }> {
  const response = await fetch(`${API_BASE_URL}/start_simulation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      projectId: params.projectId,
      hazard: params.hazardType.toLowerCase(),
      scenario: params.scenarioYear.toString(),
      year: params.scenarioYear
    })
  });
  if (!response.ok) throw new Error('Failed to start simulation');
  return response.json();
}

export async function checkSimulationStatus(id: string): Promise<{ status: string }> {
  const response = await fetch(`${API_BASE_URL}/check_status/${id}`);
  if (!response.ok) throw new Error('Failed to check status');
  return response.json();
}

export async function getSimulationResults(id: string): Promise<SimulationResult> {
  const response = await fetch(`${API_BASE_URL}/simulation_results/${id}`);
  if (!response.ok) throw new Error('Failed to fetch results');
  return response.json();
}

export async function createProject(project: Partial<Project>, clerkId?: string): Promise<Project> {
  const response = await fetch(`${API_BASE_URL}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...project, clerkId })
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to create project');
  }
  return response.json();
}

export async function generateReport(simulationId: string): Promise<{ report_url: string }> {
  const response = await fetch(`${API_BASE_URL}/generate_report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ simulation_id: simulationId })
  });
  if (!response.ok) throw new Error('Failed to generate report');
  return response.json();
}

export async function runEvaluation(data: {
  location: { lat: number; lng: number };
  infraType: string;
  year: number;
  budget: number;
  hazard: string;
  scenario: string;
  userEmail?: string;
  clerkId?: string;
}): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Evaluation failed');
  }
  return response.json();
}

export async function generatePDFReport(projectId: string, email: string, clerkId?: string): Promise<{
  success: boolean;
  reportPath: string;
  emailSent: boolean;
  message: string;
}> {
  const response = await fetch(`${API_BASE_URL}/report/${projectId}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, clerkId })
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Report generation failed');
  }
  return response.json();
}

export async function calculateROI(data: {
  budget: number;
  riskScore: number;
  hazard: string;
  infraType: string;
  lifespanYears?: number;
}): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/roi/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Failed to calculate ROI');
  return response.json();
}

export async function getSubscriptionPlans(): Promise<any[]> {
  const response = await fetch(`${API_BASE_URL}/subscription/plans`);
  if (!response.ok) throw new Error('Failed to fetch subscription plans');
  return response.json();
}

export async function getSubscriptionStatus(clerkId: string): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/subscription/status?clerkId=${encodeURIComponent(clerkId)}`);
  if (!response.ok) throw new Error('Failed to fetch subscription status');
  return response.json();
}

export async function subscribeToPlan(clerkId: string, planName: string): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/subscription/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clerkId, planName })
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Subscription failed');
  }
  return response.json();
}

export async function cancelSubscription(clerkId: string): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/subscription/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clerkId })
  });
  if (!response.ok) throw new Error('Failed to cancel subscription');
  return response.json();
}

export function getReportDownloadUrl(projectId: string, clerkId?: string): string {
  const baseUrl = `${API_BASE_URL}/report/${projectId}/download`;
  return clerkId ? `${baseUrl}?clerkId=${encodeURIComponent(clerkId)}` : baseUrl;
}
