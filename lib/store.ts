import { create } from "zustand"

export interface Scenario {
  id: string
  type: "hurricane" | "flood" | "fire" | "earthquake"
  name: string
  severity: number
  active: boolean
  probability: number
  estimatedLoss: number
}

export interface AssetData {
  id: string
  name: string
  location: { lat: number; lng: number }
  value: number
  type: string
}

export interface RiskStore {
  asset: AssetData
  scenarios: Scenario[]
  selectedScenarios: string[]
  mapCenter: { lat: number; lng: number }
  mapZoom: number
  analysisResults: any | null
  aiInsights: string[]
  variables: {
    wind_speed: number
    humidity: number
    temperature: number
    vegetation_density: number
    population_density: number
    infrastructure_density: number
  }
  isRunning: boolean

  setAsset: (asset: AssetData) => void
  addScenario: (scenario: Scenario) => void
  toggleScenario: (id: string) => void
  removeScenario: (id: string) => void
  setMapCenter: (center: { lat: number; lng: number }) => void
  setMapZoom: (zoom: number) => void
  runAnalysis: () => void
  stopAnalysis: () => void
  clearAnalysis: () => void
  resetScenario: () => void
  updateVariable: (key: string, value: number) => void
}

export const useRiskStore = create<RiskStore>((set, get) => ({
  asset: {
    id: "1",
    name: "Riverside Office Complex",
    location: { lat: 40.7128, lng: -74.006 },
    value: 25000000,
    type: "Commercial Building",
  },
  scenarios: [
    {
      id: "s1",
      type: "hurricane",
      name: "Category 3 Hurricane",
      severity: 3,
      active: false,
      probability: 0.15,
      estimatedLoss: 3750000,
    },
    {
      id: "s2",
      type: "flood",
      name: "100-Year Flood",
      severity: 4,
      active: false,
      probability: 0.01,
      estimatedLoss: 5000000,
    },
    {
      id: "s3",
      type: "fire",
      name: "Major Fire Event",
      severity: 5,
      active: false,
      probability: 0.002,
      estimatedLoss: 12000000,
    },
    {
      id: "s4",
      type: "earthquake",
      name: "Magnitude 6.5 Earthquake",
      severity: 4,
      active: false,
      probability: 0.05,
      estimatedLoss: 8500000,
    },
  ],
  selectedScenarios: [],
  mapCenter: { lat: 40.7128, lng: -74.006 },
  mapZoom: 13,
  analysisResults: null,
  aiInsights: [],
  variables: {
    wind_speed: 15,
    humidity: 50,
    temperature: 75,
    vegetation_density: 60,
    population_density: 1000,
    infrastructure_density: 40,
  },
  isRunning: false,

  setAsset: (asset) => set({ asset }),

  addScenario: (scenario) =>
    set((state) => ({
      scenarios: [...state.scenarios, scenario],
    })),

  toggleScenario: (id) =>
    set((state) => {
      const scenarios = state.scenarios.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
      const selectedScenarios = scenarios.filter((s) => s.active).map((s) => s.id)
      return { scenarios, selectedScenarios }
    }),

  removeScenario: (id) =>
    set((state) => ({
      scenarios: state.scenarios.filter((s) => s.id !== id),
      selectedScenarios: state.selectedScenarios.filter((sid) => sid !== id),
    })),

  setMapCenter: (center) => set({ mapCenter: center }),

  setMapZoom: (zoom) => set({ mapZoom: zoom }),

  runAnalysis: () => {
    const state = get()
    const activeScenarios = state.scenarios.filter((s) => s.active)

    if (activeScenarios.length === 0) return

    // Simulate analysis results
    const totalLoss = activeScenarios.reduce((sum, s) => sum + s.estimatedLoss, 0)
    const avgProbability = activeScenarios.reduce((sum, s) => sum + s.probability, 0) / activeScenarios.length

    const analysisResults = {
      totalEstimatedLoss: totalLoss,
      averageProbability: avgProbability,
      expectedAnnualLoss: totalLoss * avgProbability,
      riskScore: Math.min(100, (totalLoss / state.asset.value) * 100 * (1 + avgProbability * 10)),
    }

    const aiInsights = [
      `Based on ${activeScenarios.length} selected scenario(s), the total estimated loss is $${(totalLoss / 1000000).toFixed(1)}M`,
      `The combined probability of occurrence is ${(avgProbability * 100).toFixed(2)}%, resulting in an expected annual loss of $${(analysisResults.expectedAnnualLoss / 1000).toFixed(0)}K`,
      `Risk score: ${analysisResults.riskScore.toFixed(1)}/100 - ${analysisResults.riskScore > 50 ? "High risk" : "Moderate risk"} classification`,
      `Recommendation: ${analysisResults.riskScore > 50 ? "Consider additional mitigation measures and insurance coverage" : "Current risk profile is within acceptable parameters"}`,
    ]

    set({ analysisResults, aiInsights, isRunning: true })
  },

  stopAnalysis: () => set({ isRunning: false }),

  clearAnalysis: () => set({ analysisResults: null, aiInsights: [] }),

  resetScenario: () =>
    set({
      variables: {
        wind_speed: 15,
        humidity: 50,
        temperature: 75,
        vegetation_density: 60,
        population_density: 1000,
        infrastructure_density: 40,
      },
      isRunning: false,
    }),

  updateVariable: (key, value) =>
    set((state) => ({
      variables: {
        ...state.variables,
        [key]: value,
      },
    })),
}))

export const useSimulationStore = create<RiskStore>((set, get) => ({
  asset: {
    id: "1",
    name: "Riverside Office Complex",
    location: { lat: 40.7128, lng: -74.006 },
    value: 25000000,
    type: "Commercial Building",
  },
  scenarios: [
    {
      id: "s1",
      type: "hurricane",
      name: "Category 3 Hurricane",
      severity: 3,
      active: false,
      probability: 0.15,
      estimatedLoss: 3750000,
    },
    {
      id: "s2",
      type: "flood",
      name: "100-Year Flood",
      severity: 4,
      active: false,
      probability: 0.01,
      estimatedLoss: 5000000,
    },
    {
      id: "s3",
      type: "fire",
      name: "Major Fire Event",
      severity: 5,
      active: false,
      probability: 0.002,
      estimatedLoss: 12000000,
    },
    {
      id: "s4",
      type: "earthquake",
      name: "Magnitude 6.5 Earthquake",
      severity: 4,
      active: false,
      probability: 0.05,
      estimatedLoss: 8500000,
    },
  ],
  selectedScenarios: [],
  mapCenter: { lat: 40.7128, lng: -74.006 },
  mapZoom: 13,
  analysisResults: null,
  aiInsights: [],
  variables: {
    wind_speed: 15,
    humidity: 50,
    temperature: 75,
    vegetation_density: 60,
    population_density: 1000,
    infrastructure_density: 40,
  },
  isRunning: false,

  setAsset: (asset) => set({ asset }),

  addScenario: (scenario) =>
    set((state) => ({
      scenarios: [...state.scenarios, scenario],
    })),

  toggleScenario: (id) =>
    set((state) => {
      const scenarios = state.scenarios.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
      const selectedScenarios = scenarios.filter((s) => s.active).map((s) => s.id)
      return { scenarios, selectedScenarios }
    }),

  removeScenario: (id) =>
    set((state) => ({
      scenarios: state.scenarios.filter((s) => s.id !== id),
      selectedScenarios: state.selectedScenarios.filter((sid) => sid !== id),
    })),

  setMapCenter: (center) => set({ mapCenter: center }),

  setMapZoom: (zoom) => set({ mapZoom: zoom }),

  runAnalysis: () => {
    const state = get()
    const activeScenarios = state.scenarios.filter((s) => s.active)

    if (activeScenarios.length === 0) return

    // Simulate analysis results
    const totalLoss = activeScenarios.reduce((sum, s) => sum + s.estimatedLoss, 0)
    const avgProbability = activeScenarios.reduce((sum, s) => sum + s.probability, 0) / activeScenarios.length

    const analysisResults = {
      totalEstimatedLoss: totalLoss,
      averageProbability: avgProbability,
      expectedAnnualLoss: totalLoss * avgProbability,
      riskScore: Math.min(100, (totalLoss / state.asset.value) * 100 * (1 + avgProbability * 10)),
    }

    const aiInsights = [
      `Based on ${activeScenarios.length} selected scenario(s), the total estimated loss is $${(totalLoss / 1000000).toFixed(1)}M`,
      `The combined probability of occurrence is ${(avgProbability * 100).toFixed(2)}%, resulting in an expected annual loss of $${(analysisResults.expectedAnnualLoss / 1000).toFixed(0)}K`,
      `Risk score: ${analysisResults.riskScore.toFixed(1)}/100 - ${analysisResults.riskScore > 50 ? "High risk" : "Moderate risk"} classification`,
      `Recommendation: ${analysisResults.riskScore > 50 ? "Consider additional mitigation measures and insurance coverage" : "Current risk profile is within acceptable parameters"}`,
    ]

    set({ analysisResults, aiInsights, isRunning: true })
  },

  stopAnalysis: () => set({ isRunning: false }),

  clearAnalysis: () => set({ analysisResults: null, aiInsights: [] }),

  resetScenario: () =>
    set({
      variables: {
        wind_speed: 15,
        humidity: 50,
        temperature: 75,
        vegetation_density: 60,
        population_density: 1000,
        infrastructure_density: 40,
      },
      isRunning: false,
    }),

  updateVariable: (key, value) =>
    set((state) => ({
      variables: {
        ...state.variables,
        [key]: value,
      },
    })),
}))
