import dotenv from 'dotenv'
dotenv.config()

export const config = {
	// Configuración del servidor
	server: {
		port: process.env.PORT || 3000,
		env: process.env.NODE_ENV || 'development'
	},

	// Configuración de Google GenAI
	genAI: {
		apiKey: process.env.GEMINI_API_KEY,
		model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
		maxTokens: parseInt(process.env.GEMINI_MAX_TOKENS) || 1000,
		temperature: parseFloat(process.env.GEMINI_TEMPERATURE) || 0.7
	},

	// Configuración de CORS
	cors: {
		development: {
			origin: true, // Permite cualquier origen
			credentials: true
		},
		production: {
			origin: process.env.ALLOWED_ORIGINS
				? process.env.ALLOWED_ORIGINS.split(',').map((url) => url.trim())
				: [],
			credentials: true,
			optionsSuccessStatus: 200
		}
	},

	omdb: {
		apiKey: process.env.OMDB_API_KEY
	},

	webhooks: {
		movies: process.env.MOVIE_WEBHOOK || ''
	}
}

// Validar configuración requerida
export const validateConfig = () => {
	const errors = []

	if (!config.genAI.apiKey) {
		errors.push('GEMINI_API_KEY es requerida')
	}

	if (errors.length > 0) {
		console.error('❌ Errores de configuración:', errors)
		return false
	}

	console.log('✅ Configuración validada correctamente')
	return true
}
