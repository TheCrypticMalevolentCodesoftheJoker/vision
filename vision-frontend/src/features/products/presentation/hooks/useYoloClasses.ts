import datasetYaml from '@/assets/data/dataset.yaml?raw'

function parseYoloClasses(yaml: string): string[] {
  const classes: string[] = []
  let inNames = false
  for (const line of yaml.split('\n')) {
    if (/^names\s*:/.test(line)) { inNames = true; continue }
    if (inNames) {
      const m = line.match(/^\s+\d+\s*:\s*(.+)/)
      if (m) classes.push(m[1].trim())
      else if (/^\S/.test(line) && line.trim()) break
    }
  }
  return classes
}

export const yoloClasses = parseYoloClasses(datasetYaml)

