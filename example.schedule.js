import express from 'express'
import dotenv from 'dotenv'
import { GoogleGenAI, Type } from '@google/genai'

dotenv.config()

let meetings = []

const app = express()
app.use(express.json())

// Inicializa GenAI
const ai = new GoogleGenAI({
	apiKey: process.env.GEMINI_API_KEY
})

// --- Function Declarations ---
const scheduleMeetingFunctionDeclaration = {
	name: 'schedule_meeting',
	description:
		'Programa una reunión con los participantes indicados en una fecha y hora determinadas, de manera clara y legible.',
	parameters: {
		type: Type.OBJECT,
		properties: {
			participants: {
				type: Type.ARRAY,
				items: { type: Type.STRING },
				description:
					'Lista de participantes, que puede incluir nombres individuales, correos electrónicos o grupos de personas.'
			},
			date: {
				type: Type.STRING,
				description: `Fecha de la reunión en formato natural y legible, por ejemplo: "sábado 28 de septiembre de 2025". 
Convierte cualquier expresión relativa como "próximo sábado", "mañana" o "viernes que viene" en una fecha exacta legible con relación al día actual ${new Date().toLocaleDateString(
					'es-ES',
					{ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
				)}`
			},
			time: {
				type: Type.STRING,
				description:
					'Hora de la reunión en formato legible, por ejemplo: "15:00" o "3 de la tarde".'
			},
			topic: {
				type: Type.STRING,
				description:
					'El tema o asunto de la reunión, escrito de manera natural y clara.'
			}
		},
		required: ['participants', 'date', 'time', 'topic']
	}
}

const getMeetingFunctionDeclaration = {
	name: 'get_meeting',
	description:
		'Obtiene la información de una reunión programada dada una fecha y hora específicas.',
	parameters: {
		type: Type.OBJECT,
		properties: {
			date: {
				type: Type.STRING,
				description:
					'Fecha de la reunión en formato legible, ej. "sábado 28 de septiembre de 2025".'
			},
			time: {
				type: Type.STRING,
				description: 'Hora de la reunión en formato legible, ej. "15:00".'
			}
		},
		required: ['date', 'time']
	}
}

// --- Función real ---
const scheduleMeeting = ({ participants, date, time, topic }) => {
	const meeting = { participants, date, time, topic }
	meetings.push(meeting)
	return `Reunión programada con ${participants.join(
		', '
	)} el ${date} a las ${time} para ${topic}.`
}

const getMeeting = ({ date, time }) => {
	const meeting = meetings.find((m) => m.date === date && m.time === time)
	if (!meeting) return `No hay reunión registrada el ${date} a las ${time}.`

	return `Reunión encontrada: con ${meeting.participants.join(', ')} el ${
		meeting.date
	} a las ${meeting.time} para ${meeting.topic}.`
}

// Configuración de herramientas
const config = {
	tools: [
		{
			functionDeclarations: [
				scheduleMeetingFunctionDeclaration,
				getMeetingFunctionDeclaration
			]
		}
	]
}

// --- Endpoint de chat ---
app.post('/api/chat', async (req, res) => {
	console.log(meetings)

	try {
		const userText = req.body.text
		if (!userText)
			return res.status(400).json({ error: 'Falta texto del usuario' })

		const contents = [{ role: 'user', parts: [{ text: userText }] }]

		// Primer request para detectar functionCall
		const response = await ai.models.generateContent({
			model: 'gemini-2.5-flash',
			contents,
			config
		})

		let finalText = ''

		if (response.functionCalls && response.functionCalls.length > 0) {
			const functionCall = response.functionCalls[0]
			let result = ''

			if (functionCall.name === 'schedule_meeting') {
				result = scheduleMeeting(functionCall.args)
			} else if (functionCall.name === 'get_meeting') {
				result = getMeeting(functionCall.args)
			}

			const function_response_part = {
				name: functionCall.name,
				response: { result }
			}

			contents.push(response.candidates[0].content)
			contents.push({
				role: 'user',
				parts: [{ functionResponse: function_response_part }]
			})

			const final_response = await ai.models.generateContent({
				model: 'gemini-2.5-flash',
				contents,
				config
			})

			finalText = final_response.text
		} else {
			finalText = response.candidates[0].content.parts[0].text
		}
		console.log(meetings)

		res.status(200).json({ response: finalText })
	} catch (err) {
		console.error(err)
		res.status(500).json({ error: 'Error procesando la solicitud' })
	}
})

// Inicia servidor
const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
