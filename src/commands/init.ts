import { writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import chalk from 'chalk'

const DEFAULT_CONFIG = {
  baseUrl: 'http://localhost:3000',
  outputDir: '.ghostuser',
  journeysDir: 'ghostuser/journeys',
  browser: 'chromium',
}

const EXAMPLE_JOURNEY = `import { type Page } from '@playwright/test'
import { type JourneyResult } from 'ghostuser'

export const name = 'homepage-load'
export const description = 'Verifies the homepage loads and shows key content'

export async function run(page: Page): Promise<JourneyResult> {
  await page.goto('/')

  const title = await page.title()
  const h1 = await page.locator('h1').first().textContent().catch(() => null)

  return {
    name,
    passed: !!title,
    steps: [
      { label: 'Page title', value: title },
      { label: 'H1', value: h1 ?? '(none)' },
    ],
  }
}
`

export function initCommand() {
  const cwd = process.cwd()
  const configPath = join(cwd, 'ghostuser.config.json')
  const journeysDir = join(cwd, 'ghostuser/journeys')

  if (existsSync(configPath)) {
    console.log(chalk.yellow('ghostuser.config.json already exists — skipping'))
  } else {
    writeFileSync(configPath, JSON.stringify(DEFAULT_CONFIG, null, 2))
    console.log(chalk.green('✔') + ' Created ghostuser.config.json')
  }

  if (!existsSync(journeysDir)) {
    mkdirSync(journeysDir, { recursive: true })
    writeFileSync(join(journeysDir, 'homepage.journey.ts'), EXAMPLE_JOURNEY)
    console.log(chalk.green('✔') + ' Created ghostuser/journeys/homepage.journey.ts')
  } else {
    console.log(chalk.yellow('ghostuser/journeys already exists — skipping'))
  }

  console.log('\n' + chalk.bold('Next:') + ' edit ghostuser.config.json with your base URL, then run:')
  console.log('  npx ghostuser run\n')
}
