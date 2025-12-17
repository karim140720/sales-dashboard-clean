#!/usr/bin/env node

/**
 * WebSocket HMR Server for Development
 * Handles real WebSocket connections on port 3009
 * Prevents HMR connection errors in Vite dev mode
 * 
 * Usage: node ws-hmr-server.mjs
 * Environment: HMR_HOST, HMR_PORT
 */

import http from 'http'
import { WebSocketServer } from 'ws'

// Read host/port from env so `npm run dev:hmr` and `start-dev.js` agree
const PORT = parseInt(process.env.HMR_PORT || '3009', 10)
const HOST = process.env.HMR_HOST || 'localhost'

// Create HTTP server
const server = http.createServer((req, res) => {
  // Only provide health information on the dedicated /health endpoint.
  // Avoid exposing internal details on other routes to prevent accidental
  // logging of the server state when non-health requests (e.g. /) are made.
  if (req.url === '/health') {
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    })
    res.end(JSON.stringify({
      status: '✅ HMR Server Active',
      protocol: 'WebSocket',
      host: HOST,
      port: PORT,
      wsUrl: `ws://${HOST}:${PORT}`,
      timestamp: new Date().toISOString()
    }))
    return
  }

  // For all other paths, return plain 404 — WebSocket upgrades will be
  // handled by the WebSocketServer, so regular GETs should not return the
  // full health JSON to avoid accidental printing.
  res.writeHead(404, { 'Content-Type': 'text/plain' })
  res.end('Not Found')
})

// Create WebSocket server
const wss = new WebSocketServer({ server })

let clientCount = 0

wss.on('connection', (ws) => {
  clientCount++
  console.log(`✅ HMR Client connected (#${clientCount})`)

  // Keep connection alive but don't send updates
  // Vite handles the actual HMR updates
  ws.on('message', (data) => {
    // Just acknowledge, don't broadcast
    try {
      const msg = JSON.parse(data.toString())
      if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }))
      }
    } catch (e) {
      // Ignore parse errors
    }
  })

  ws.on('close', () => {
    clientCount--
    console.log(`❌ Client disconnected (${clientCount} remaining)`)
  })

  ws.on('error', (error) => {
    console.error(`⚠️  WebSocket error: ${error.message}`)
  })
})

// Handle errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} already in use`)
    console.error('   Try: taskkill /PID <pid> /F')
    process.exit(1)
  } else {
    console.error(`❌ Server error: ${error.message}`)
    process.exit(1)
  }
})

// Start server
server.listen(PORT, HOST, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║       🟢 WebSocket HMR Server STARTED                     ║
╠════════════════════════════════════════════════════════════╣
║ Host:        ${HOST.padEnd(50)} ║
║ Port:        ${PORT.toString().padEnd(50)} ║
║ URL:         http://${HOST}:${PORT} ║
║ WebSocket:   ws://${HOST}:${PORT} ║
╠════════════════════════════════════════════════════════════╣
║ Ready for HMR connections...                              ║
║ Press Ctrl+C to stop                                      ║
╚════════════════════════════════════════════════════════════╝
  `)
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n🛑 Shutting down HMR server...')
  wss.clients.forEach((client) => client.close())
  server.close(() => {
    console.log('✅ Server stopped')
    process.exit(0)
  })
})

process.on('SIGTERM', () => {
  console.log('\n\n🛑 Shutting down HMR server...')
  wss.clients.forEach((client) => client.close())
  server.close(() => {
    console.log('✅ Server stopped')
    process.exit(0)
  })
})
