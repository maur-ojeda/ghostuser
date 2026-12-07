#!/usr/bin/env node
import { Command } from 'commander'
import { initCommand } from './commands/init.js'
import { runCommand } from './commands/run.js'
import { reportCommand } from './commands/report.js'

const program = new Command()

program
  .name('ghostuser')
  .description('Synthetic user journeys — run Playwright flows against any web app')
  .version('0.1.0')

program
  .command('init')
  .description('Scaffold a ghostuser config and example journeys in the current project')
  .action(initCommand)

program
  .command('run')
  .description('Run all journeys and collect results')
  .option('-u, --url <url>', 'Base URL to test against (overrides ghostuser.config.json)')
  .option('-j, --journey <name>', 'Run a single journey by name')
  .action(runCommand)

program
  .command('report')
  .description('Generate an HTML report from the last run')
  .action(reportCommand)

program.parse()
