import fs from 'fs'
import {
	transcribeAudio,
	generateResponseWithFunctions,
	isGenAIAvailable
} from '../services/genAIService.js'
import { omdbToolsConfig } from '../config/omdbToolsConfig.js'

// Map para historial por sessionId
const conversations = new Map()

function getConversation(sessionId) {
	if (!conversations.has(sessionId)) {
		conversations.set(sessionId, [])
	}
	return conversations.get(sessionId)
}

async function handleMovieQuery(inputText, sessionId, history) {
	if (!isGenAIAvailable()) {
		throw new Error('Servicio de AI no disponible. Revisa la configuración.')
	}

	const aiResult = await generateResponseWithFunctions(
		inputText,
		omdbToolsConfig,
		history,
		sessionId
	)

	if (!aiResult.success) {
		throw new Error(aiResult.error || 'Error generando respuesta del bot')
	}

	// Formatear historial para el frontend
	const chatHistory = history.map((entry) => ({
		role: entry.role,
		content: entry.parts[0].text,
		timestamp: new Date().toISOString()
	}))

	return {
		response: aiResult.response,
		history: chatHistory
	}
}

export async function movieHandler(req, res) {
	const { sessionId } = req.body
	if (!req.file)
		return res.status(400).json({ error: 'No se recibió ningún archivo' })
	if (!sessionId) return res.status(400).json({ error: 'Falta sessionId' })

	try {
		const history = getConversation(sessionId)

		const transcription = await transcribeAudio(req.file.path)
		fs.unlinkSync(req.file.path)
		if (!transcription.success) throw new Error(transcription.error)

		const result = await handleMovieQuery(
			transcription.text,
			sessionId,
			history
		)
		res.json(result)
	} catch (err) {
		if (req.file) fs.unlinkSync(req.file.path)
		res.status(500).json({ error: err.message })
	}
}

export async function movieHandlerText(req, res) {
	const { sessionId, text } = req.body
	if (!text)
		return res.status(400).json({ error: 'Falta el texto del usuario' })
	if (!sessionId) return res.status(400).json({ error: 'Falta sessionId' })

	try {
		const history = getConversation(sessionId)
		const result = await handleMovieQuery(text, sessionId, history)
		res.json(result)
	} catch (err) {
		res.status(500).json({ error: err.message })
	}
}

// Controlador para obtener información del chat / API
export const getChatInfo = (req, res) => {
	res.json({
		message: 'Movie Bot API funcionando correctamente',
		endpoints: {
			GET: '/movie/:movie?type=&mode= - Buscar información de una película',
			GET: '/info - Información general de la API'
		}
	})
}
