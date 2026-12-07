import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import chalk from 'chalk'

export function reportCommand() {
  const cwd = process.cwd()
  const outputDir = resolve(cwd, '.ghostuser')
  const resultsPath = join(outputDir, 'results.json')

  if (!existsSync(resultsPath)) {
    console.log(chalk.yellow('No results found. Run `ghostuser run` first.'))
    return
  }

  const summary = JSON.parse(readFileSync(resultsPath, 'utf8'))
  const html = buildHtml(summary)
  const reportPath = join(outputDir, 'report.html')
  writeFileSync(reportPath, html)
  console.log(chalk.green('✔') + ` Report saved to ${reportPath}`)
  console.log('Open it with: ' + chalk.cyan(`open ${reportPath}`))
}

function buildHtml(summary: { timestamp: string; baseUrl: string; results: any[] }): string {
  const passed = summary.results.filter(r => r.passed).length
  const failed = summary.results.length - passed

  const rows = summary.results.map(r => {
    const badge = r.passed
      ? '<span class="badge pass">PASS</span>'
      : '<span class="badge fail">FAIL</span>'
    const steps = r.steps?.map((s: any) => `<li><strong>${s.label}:</strong> ${s.value ?? '—'}</li>`).join('') ?? ''
    const error = r.error ? `<p class="error">${r.error}</p>` : ''
    return `<details><summary>${badge} ${r.name ?? r.file}</summary><ul>${steps}</ul>${error}</details>`
  }).join('\n')

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Ghostuser Report</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; color: #111; }
  h1 { font-size: 1.5rem; }
  .meta { color: #666; font-size: .875rem; margin-bottom: 1.5rem; }
  .summary { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
  .stat { padding: .5rem 1rem; border-radius: .375rem; font-weight: 600; }
  .stat.pass { background: #dcfce7; color: #166534; }
  .stat.fail { background: #fee2e2; color: #991b1b; }
  details { border: 1px solid #e5e7eb; border-radius: .375rem; margin-bottom: .5rem; padding: .5rem .75rem; }
  summary { cursor: pointer; font-size: .9rem; }
  .badge { font-size: .7rem; padding: .1rem .4rem; border-radius: .25rem; font-weight: 700; margin-right: .4rem; }
  .badge.pass { background: #dcfce7; color: #166534; }
  .badge.fail { background: #fee2e2; color: #991b1b; }
  ul { margin: .5rem 0 0 1rem; font-size: .85rem; color: #374151; }
  .error { color: #991b1b; font-size: .85rem; font-family: monospace; margin: .5rem 0 0; }
</style>
</head>
<body>
<h1>👻 Ghostuser Report</h1>
<p class="meta">Base URL: <strong>${summary.baseUrl}</strong> · Run at: ${new Date(summary.timestamp).toLocaleString()}</p>
<div class="summary">
  <span class="stat pass">${passed} passed</span>
  ${failed > 0 ? `<span class="stat fail">${failed} failed</span>` : ''}
</div>
${rows}
</body>
</html>`
}
