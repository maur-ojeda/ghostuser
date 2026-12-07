export interface GhostUserConfig {
  baseUrl: string
  outputDir: string
  journeysDir: string
  browser: 'chromium' | 'firefox' | 'webkit'
}

export interface JourneyStep {
  label: string
  value?: string | null
}

export interface JourneyResult {
  name: string
  passed: boolean
  steps: JourneyStep[]
  error?: string
}

export interface RunResult extends JourneyResult {
  file: string
  durationMs: number
}
