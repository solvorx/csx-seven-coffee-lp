import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '../..')
const landingBaseDir = path.resolve(rootDir, 'landing-base')

const targetArg = process.argv[2]
if (!targetArg) {
  console.error('Error: Debes especificar el cliente. Ejemplo: npm run make-standalone client-kafea')
  process.exit(1)
}

const clientFolder = targetArg.startsWith('client-') ? targetArg : `client-${targetArg}`
const clientDir = path.resolve(rootDir, clientFolder)

if (!fs.existsSync(clientDir)) {
  console.error(`Error: La carpeta ${clientFolder} no existe en ${rootDir}`)
  process.exit(1)
}

console.log(`📦 Convirtiendo ${clientFolder} en repositorio autosuficiente para Vercel...`)

// 1. Copiar landing-base a client-<slug>/packages/landing-base
const targetPackagesDir = path.join(clientDir, 'packages')
const targetLandingBaseDir = path.join(targetPackagesDir, 'landing-base')

function copyRecursiveSync(src: string, dest: string) {
  const exists = fs.existsSync(src)
  const stats = exists && fs.statSync(src)
  const isDirectory = exists && stats && stats.isDirectory()

  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true })
    }
    fs.readdirSync(src).forEach((childItemName) => {
      if (childItemName === 'node_modules' || childItemName === '.next' || childItemName === '.git') return
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName))
    })
  } else {
    fs.copyFileSync(src, dest)
  }
}

copyRecursiveSync(landingBaseDir, targetLandingBaseDir)
console.log(`  ✓ Copiado landing-base a ${clientFolder}/packages/landing-base`)

// 2. Actualizar client-<slug>/package.json
const clientPkgPath = path.join(clientDir, 'package.json')
if (fs.existsSync(clientPkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(clientPkgPath, 'utf-8'))
  pkg.dependencies = {
    ...pkg.dependencies,
    zod: '^3.23.8',
    '@tuempresa/landing-base': 'file:./packages/landing-base',
  }
  pkg.devDependencies = {
    ...pkg.devDependencies,
    tsx: '^4.19.0',
    typescript: '^5.7.0',
    '@types/node': '^22.10.0',
    '@types/react': '^19.2.0',
  }
  fs.writeFileSync(clientPkgPath, JSON.stringify(pkg, null, 2) + '\n')
  console.log(`  ✓ Actualizado ${clientFolder}/package.json con dependencias locales`)
}

// 3. Inlinear tsconfig.json principal
const baseTsConfig = {
  compilerOptions: {
    target: 'ES2022',
    lib: ['dom', 'dom.iterable', 'ES2022'],
    module: 'ESNext',
    moduleResolution: 'bundler',
    strict: true,
    jsx: 'react-jsx',
    esModuleInterop: true,
    skipLibCheck: true,
    resolveJsonModule: true,
    isolatedModules: true,
    forceConsistentCasingInFileNames: true,
    allowJs: true,
    incremental: true,
    noEmit: true,
    plugins: [{ name: 'next' }],
    paths: { '@/*': ['./*'] },
  },
  include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
  exclude: ['node_modules'],
}

const clientTsConfigPath = path.join(clientDir, 'tsconfig.json')
fs.writeFileSync(clientTsConfigPath, JSON.stringify(baseTsConfig, null, 2) + '\n')
console.log(`  ✓ Inlineado ${clientFolder}/tsconfig.json`)

// 4. Inlinear tsconfig.json del paquete landing-base copiado
const pkgTsConfig = {
  compilerOptions: {
    target: 'ES2022',
    lib: ['dom', 'dom.iterable', 'ES2022'],
    module: 'ESNext',
    moduleResolution: 'bundler',
    strict: true,
    jsx: 'react-jsx',
    baseUrl: '.',
    esModuleInterop: true,
    skipLibCheck: true,
    resolveJsonModule: true,
    isolatedModules: true,
    forceConsistentCasingInFileNames: true,
    allowJs: true,
  },
  include: ['**/*.ts', '**/*.tsx'],
  exclude: ['node_modules'],
}

const pkgTsConfigPath = path.join(targetLandingBaseDir, 'tsconfig.json')
fs.writeFileSync(pkgTsConfigPath, JSON.stringify(pkgTsConfig, null, 2) + '\n')
console.log(`  ✓ Inlineado ${clientFolder}/packages/landing-base/tsconfig.json`)

console.log(`\n🎉 Listo. El cliente ${clientFolder} ahora es 100% independiente y listo para desplegar en Vercel.`)
