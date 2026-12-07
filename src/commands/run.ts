import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { glob } from 'node:fs/promises'
import { chromium, firefox, webkit } from '@playwright/test'
import chalk from 'chalk'
import ora from 'ora'
import { type GhostUserConfig, type RunResult } from '../types.js'

type RunOptions = { url?: string; journey?: string }

export async function runCommand(opts: RunOptions) {
  const cwd = process.cwd()
  const config = loadConfig(cwd, opts.url)
  const outputDir = resolve(cwd, config.outputDir)
  mkdirSync(outputDir, { recursive: true })

  const journeyFiles = await collectJourneys(cwd, config.journeysDir, opts.journey)
  if (journeyFiles.length === 0) {
    console.log(chalk.yellow('No journeys found. Run `ghostuser init` first.'))
    return
  }

  const browser = await launchBrowser(config.browser)
  const results: RunResult[] = []

  for (const file of journeyFiles) {
    const spinner = ora(`Running ${file}`).start()
    try {
      const journey = await import(resolve(cwd, file))
      const page = await browser.newPage()
      await page.goto(config.baseUrl)
      const result = await journey.run(page)
      await page.close()
      results.push({ ...result, file, durationMs: 0 })
      spinner.succeed(chalk.green(result.name ?? file))
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      results.push({ name: file, file, passed: false, steps: [], error: message, durationMs: 0 })
      spinner.fail(chalk.red(file))
    }
  }

  await browser.close()

  const summary = { timestamp: new Date().toISOString(), baseUrl: config.baseUrl, results }
  writeFileSync(join(outputDir, 'results.json'), JSON.stringify(summary, null, 2))

  const passed = results.filter(r => r.passed).length
  const failed = results.length - passed
  console.log(`\n${chalk.bold('Results:')} ${chalk.green(passed + ' passed')}  ${failed > 0 ? chalk.red(failed + ' failed') : chalk.gray('0 failed')}`)
  console.log(`Saved to ${join(config.outputDir, 'results.json')}`)
  console.log('Run ' + chalk.cyan('ghostuser report') + ' to generate an HTML report\n')
}

function loadConfig(cwd: string, urlOverride?: string): GhostUserConfig {
  const configPath = join(cwd, 'ghostuser.config.json')
  const defaults: GhostUserConfig = {
    baseUrl: 'http://localhost:3000',
    outputDir: '.ghostuser',
    journeysDir: 'ghostuser/journeys',
    browser: 'chromium',
  }
  const config = existsSync(configPath)
    ? { ...defaults, ...JSON.parse(readFileSync(configPath, 'utf8')) }
    : defaults
  if (urlOverride) config.baseUrl = urlOverride
  return config
}

async function collectJourneys(cwd: string, dir: string, filter?: string): Promise<string[]> {
  const pattern = join(dir, '**/*.journey.{ts,js}')
  const files: string[] = []
  for await (const f of glob(pattern, { cwd })) {
    if (!filter || f.includes(filter)) files.push(f)
  }
  return files
}

async function launchBrowser(name: GhostUserConfig['browser']) {
  if (name === 'firefox') return firefox.launch()
  if (name === 'webkit') return webkit.launch()
  return chromium.launch()
}
