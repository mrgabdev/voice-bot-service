import {
	GoogleGenAI,
	createUserContent,
	createPartFromUri
} from '@google/genai'
import { config } from '../config/config.js'
import {
	fetchMovies,
	fetchMovie,
	saveMovie,
	getSavedMovies
} from './omdbService.js'
import { OMDB_FUNCTION_NAMES } from '../config/omdbToolsConfig.js'

// Configuración de Google GenAI
let genAI = null

// Mapeo de funciones disponibles
const functionHandlers = {
	[OMDB_FUNCTION_NAMES.FETCH_MOVIES]: fetchMovies,
	[OMDB_FUNCTION_NAMES.FETCH_MOVIE]: fetchMovie,
	[OMDB_FUNCTION_NAMES.SAVE_MOVIE]: saveMovie,
	[OMDB_FUNCTION_NAMES.GET_SAVED_MOVIES]: getSavedMovies
}

const neutralityInstruction = `
You must detect the language of my message.
Always reply in the same language I use, but keep your response neutral:
- Avoid slang, localisms, or regional expressions.
- Use standard, clear, and formal wording.
`

// Inicializar el cliente de GenAI
export const initializeGenAI = () => {
	try {
		const { apiKey, model, temperature, maxTokens } = config.genAI

		if (!apiKey) {
			throw new Error(
				'GEMINI_API_KEY no está configurada en las variables de entorno'
			)
		}

		genAI = new GoogleGenAI({ apiKey })
		console.log('✅ Google GenAI inicializado correctamente')
		console.log(`📱 Modelo: ${model}`)
		console.log(`🌡️  Temperatura: ${temperature}`)
		console.log(`📝 Max Tokens: ${maxTokens}`)
		return true
	} catch (error) {
		console.error('❌ Error inicializando Google GenAI:', error.message)
		return false
	}
}

// Función para verificar si GenAI está disponible
export const isGenAIAvailable = () => {
	return genAI !== null
}

// Función para limpiar y validar el historial
const cleanHistory = (history) => {
	// Limitar historial a últimos 10 mensajes para evitar acumulación
	const maxHistory = 10
	let cleanedHistory = history.slice(-maxHistory)

	// Filtrar mensajes válidos
	cleanedHistory = cleanedHistory.filter((msg) => {
		if (!msg.parts || !Array.isArray(msg.parts)) return false

		return msg.parts.every((part) => {
			// Validar que tenga contenido válido
			return (
				(part.text && part.text.trim()) ||
				(part.functionResponse && part.functionResponse.name)
			)
		})
	})

	return cleanedHistory
}

// Función para generar respuesta con function calling (como en example.schedule.js)
export const generateResponseWithFunctions = async (
	userText,
	toolsConfig,
	history = [],
	sessionId
) => {
	try {
		if (!genAI) {
			throw new Error(
				'GenAI no está inicializado. Llama primero a initializeGenAI()'
			)
		}

		const { model } = config.genAI

		// Limpiar historial antes de usar
		const cleanedHistory = cleanHistory(history)
		const contents = [
			...cleanedHistory,
			{
				role: 'user',
				parts: [{ text: neutralityInstruction }, { text: userText }]
			}
		]

		// Primer request para detectar functionCall
		const response = await genAI.models.generateContent({
			model,
			contents,
			config: toolsConfig
		})

		let finalText = ''

		if (response.functionCalls && response.functionCalls.length > 0) {
			const functionCall = response.functionCalls[0]

			// Ejecutar la función correspondiente
			const handler = functionHandlers[functionCall.name]
			if (!handler) {
				throw new Error(`Función ${functionCall.name} no encontrada`)
			}

			const result = await handler({ ...functionCall.args, sessionId })

			// Mantener los datos completos (incluyendo IDs) para funcionalidad interna
			let movieData = []

			if (result.success && result?.data) {
				// Manejar tanto arrays como objetos individuales
				movieData = Array.isArray(result.data) ? result.data : [result.data]
			}

			const function_response_part = {
				name: functionCall.name,
				response: {
					movies: movieData,
					message: result.success
						? `I found ${movieData.length} result(s). IMPORTANT: Never mention technical IDs such as imdbID to the user. Only describe the title, year, genre, director, actors, and synopsis naturally and conversationally.`
						: `No results found: ${result.error || 'no details'}`
				}
			}

			contents.push(response.candidates[0].content)
			contents.push({
				role: 'user',
				parts: [{ functionResponse: function_response_part }]
			})

			const final_response = await genAI.models.generateContent({
				model,
				contents,
				config: toolsConfig
			})

			finalText = final_response.text
		} else {
			finalText = response.candidates[0].content.parts[0].text
		}

		// Solo agregar al historial si hay texto válido
		if (userText && userText.trim()) {
			history.push({ role: 'user', parts: [{ text: userText.trim() }] })
		}
		if (finalText && finalText.trim()) {
			history.push({ role: 'model', parts: [{ text: finalText.trim() }] })
		}

		// Limpiar historial si se vuelve muy largo
		if (history.length > 20) {
			history.splice(0, history.length - 15) // Mantener solo los últimos 15
		}

		return {
			success: true,
			response: finalText,
			timestamp: new Date().toISOString()
		}
	} catch (error) {
		console.error('Error generando respuesta con funciones:', error)

		// Si es error de historial corrupto, intentar con historial limpio
		if (error.message && error.message.includes('required oneof field')) {
			try {
				// Reintentar sin historial
				const response = await genAI.models.generateContent({
					model: config.genAI.model,
					contents: [{ role: 'user', parts: [{ text: userText }] }],
					config: toolsConfig
				})

				const finalText =
					response.candidates?.[0]?.content?.parts?.[0]?.text ||
					'Error procesando respuesta'

				// Limpiar historial completamente
				history.length = 0
				history.push({ role: 'user', parts: [{ text: userText }] })
				history.push({ role: 'model', parts: [{ text: finalText }] })

				return {
					success: true,
					response: finalText,
					timestamp: new Date().toISOString()
				}
			} catch (retryError) {
				console.error('Error en reintento:', retryError)
			}
		}

		return {
			success: false,
			error: error.message,
			timestamp: new Date().toISOString()
		}
	}
}

export const transcribeAudio = async (filePath) => {
	try {
		if (!genAI) throw new Error('GenAI no inicializado')

		// Subir archivo
		const mimeType = 'audio/webm'
		const uploaded = await genAI.files.upload({
			file: filePath,
			config: { mimeType }
		})

		// Generar transcripción
		const result = await genAI.models.generateContent({
			model: config.genAI.model,
			contents: createUserContent([
				createPartFromUri(uploaded.uri, uploaded.mimeType),
				'Generate a transcription of the spoken audio in the same language as the input.'
			])
		})

		return { success: true, text: result.text }
	} catch (error) {
		console.error('Error transcribiendo audio:', error)
		return { success: false, error: error.message }
	}
}
