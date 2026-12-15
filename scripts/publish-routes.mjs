import { copyFile, mkdir } from 'node:fs/promises'

// Pages sert un fichier par adresse, y compris après un rechargement.
await mkdir('dist/decision', { recursive: true })
await copyFile('dist/index.html', 'dist/decision/index.html')
