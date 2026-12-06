import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { createReadStream, statSync } from 'node:fs'
import { resolve } from 'node:path'

function localAnimationLibrary(): Plugin {
  return {
    name: 'bloodvelt-local-animation-library',
    apply: 'serve',
    configureServer(server) {
      const folder = resolve(server.config.root, '../experimentos/Bloodvelt-Laboratorio-3D/sprites/universal_v3_piloto_20261205-152514-538420')
      server.middlewares.use('/game/sprites/universal-v3', (req, res, next) => {
        const name = (req.url ?? '').split('?')[0].replace(/^\//, '')
        if (!/^bv3_[a-f0-9]{40}_(south|southwest|west|northwest|north|northeast|east|southeast)\.png$/.test(name)) return next()
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const file = resolve(folder, name)
        try {
          const stat = statSync(file)
          if (!stat.isFile()) return next()
          res.setHeader('Content-Type', 'image/png')
          res.setHeader('Content-Length', stat.size)
          res.setHeader('Cache-Control', 'private, max-age=3600')
          if (req.method === 'HEAD') { res.end(); return }
          const stream = createReadStream(file)
          stream.on('error', () => res.destroy())
          stream.pipe(res)
        } catch { next() }
      })
    }
  }
}
export default defineConfig({ plugins: [react(), localAnimationLibrary()] })
