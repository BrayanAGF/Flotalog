// Hook PostToolUse (Write|Edit): ejecuta ESLint sobre el archivo .js/.jsx editado.
// Si hay problemas, los envía a Claude (exit 2) para que los corrija.
import path from 'node:path'
import { ESLint } from 'eslint'

let entrada = ''
for await (const chunk of process.stdin) entrada += chunk

const { tool_input: toolInput = {}, tool_response: toolResponse = {} } = JSON.parse(entrada || '{}')
const archivo = toolInput.file_path ?? toolResponse.filePath
const raiz = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

if (!archivo || !/\.(js|jsx|mjs)$/.test(archivo)) process.exit(0)

const relativo = path.relative(raiz, path.resolve(archivo))
if (relativo.startsWith('..') || path.isAbsolute(relativo)) process.exit(0)

try {
  const eslint = new ESLint({ cwd: raiz })
  if (await eslint.isPathIgnored(archivo)) process.exit(0)

  const resultados = await eslint.lintFiles([archivo])
  const problemas = resultados.reduce((total, r) => total + r.errorCount + r.warningCount, 0)
  if (problemas === 0) process.exit(0)

  const formato = await eslint.loadFormatter('stylish')
  process.stderr.write(`ESLint encontró problemas en ${relativo}:\n${await formato.format(resultados)}`)
  process.exit(2)
} catch (error) {
  process.stderr.write(`No se pudo ejecutar ESLint: ${error.message}\n`)
  process.exit(1)
}
