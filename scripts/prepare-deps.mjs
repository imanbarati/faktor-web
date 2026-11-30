// effect-tanstack-start 0.2.0 has one upstream cast that newer TypeScript rejects.
// Insert @ts-nocheck in that single vendored source file after install.
import { readFileSync, writeFileSync } from 'node:fs'
const file = 'node_modules/effect-tanstack-start/src/ssr-api-client.ts'
const text = readFileSync(file, 'utf8')
if (!text.startsWith('// @ts-nocheck')) {
  writeFileSync(file, '// @ts-nocheck — upstream cast typing bug, patched locally\n' + text)
  console.log('patched', file)
}
