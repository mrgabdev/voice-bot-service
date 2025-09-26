import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import botRouter from './routes/botRoutes.js'
import { initializeGenAI } from './services/genAIService.js'
import { validateConfig, config } from './config/config.js'

// Cargar variables de entorno
dotenv.config()

// Validar configuración antes de iniciar
if (!validateConfig()) {
	process.exit(1)
}

// Inicializar servicios
const genAIInitialized = initializeGenAI()

const app = express()

// Configurar CORS según el entorno
const corsOptions =
	config.server.env === 'development'
		? config.cors.development
		: config.cors.production

app.use(cors(corsOptions))

app.use(express.json())

// Rutas
app.use('/api/movie', botRouter)

// Ruta de prueba principal
app.get('/', (req, res) => {
	res.json({
		message: 'Voice Bot Service API',
		version: '1.0.0',
		status: {
			genAI: genAIInitialized ? 'Conectado' : 'Error'
		},
		endpoints: {
			'/api/chat': 'Chat con el bot'
		}
	})
})

// Ruta de health check
app.get('/health', (req, res) => {
	res.json({
		status: 'OK',
		timestamp: new Date().toISOString(),
		services: {
			genAI: genAIInitialized
		}
	})
})

// Inicia servidor
const PORT = config.server.port
app.listen(PORT, () => {
	console.log(`🚀 Server running on port ${PORT}`)
	console.log(`🌍 Environment: ${config.server.env}`)
	console.log(`📍 API Base: http://localhost:${PORT}/api`)
	console.log(
		`🔒 CORS: ${
			config.server.env === 'development' ? 'Abierto' : 'Restringido'
		}`
	)
	console.log(`🤖 GenAI Status: ${genAIInitialized ? '✅ Ready' : '❌ Error'}`)
})
