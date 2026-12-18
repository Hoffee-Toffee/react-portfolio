import express from 'express'
import * as Path from 'node:path'

import projectRoutes from './routes/projects.ts'
import secretRoutes from './routes/secrets.ts'
import subRoutes from './routes/subs.ts'

const server = express()

server.use(express.json({ limit: '50mb' }))
server.use(express.urlencoded({ extended: true, limit: '50mb' }))

server.use('/api/v1/projects', projectRoutes)
server.use('/api/v1/secret', secretRoutes)
server.use('/projects', subRoutes)
// Short links (the stream descriptions use these): /autoamb, and /autoamb/<stream> opens that
// stream's credits on the AutoAmb page.
server.get(['/autoamb', '/autoamb/'], (_, res) => res.redirect(302, '/projects/autoamb/'))
server.get('/autoamb/:stream', (req, res) => {
  const stream = req.params.stream.toLowerCase()
  res.redirect(302, /^[a-z0-9-]+$/.test(stream) ? `/projects/autoamb/#${stream}-credits` : '/projects/autoamb/')
})
server.get('/ping', (_, res) => res.json({ message: 'pong' }))

if (process.env.NODE_ENV === 'production') {
  server.use(express.static(Path.resolve('public')))
  server.use('/assets', express.static(Path.resolve('./dist/assets')))
  server.get('*', (_, res) => {
    res.sendFile(Path.resolve('./dist/index.html'))
  })
}

export default server
