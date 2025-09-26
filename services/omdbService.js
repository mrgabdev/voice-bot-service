import { config } from '../config/config.js'

const MEDIA_TYPES = {
	MOVIE: 'movie',
	SERIES: 'series',
	EPISODE: 'episode'
}

/**
 * Busca múltiples coincidencias de películas, series o episodios según título o palabra clave.
 * Retorna solo lo esencial (Title, Year, Type).
 * @param {Object} params - Parámetros de búsqueda
 * @param {string} params.title - Título o palabra clave (obligatorio)
 * @param {string} [params.type] - Tipo de contenido: "movie", "series" o "episode" (opcional)
 * @param {string} [params.year] - Año de lanzamiento para filtrar resultados (opcional)
 * @returns {Promise<{success: boolean, data?: Array, error?: string}>} Resultado de la búsqueda
 */
export async function fetchMovies({ title, type, year }) {
	if (!title) return { success: false, error: 'Falta el título' }

	try {
		const apiKey = config.omdb.apiKey
		let url = `http://www.omdbapi.com/?apikey=${apiKey}&s=${encodeURIComponent(
			title
		)}`

		if (type && MEDIA_TYPES[type.toUpperCase()]) {
			url += `&type=${MEDIA_TYPES[type.toUpperCase()]}`
		}

		if (year) {
			url += `&y=${encodeURIComponent(year)}`
		}

		const response = await fetch(url)
		const data = await response.json()

		if (data.Response === 'False') {
			return { success: false, error: data.Error }
		}

		// Solo lo esencial
		const cleaned = data.Search.map((item) => ({
			title: item.Title,
			year: item.Year,
			type: item.Type,
			imdbID: item.imdbID
		}))

		return { success: true, data: cleaned }
	} catch (err) {
		return { success: false, error: err.message }
	}
}

/**
 * Busca un resultado exacto de película, serie o episodio por título.
 * Retorna solo lo esencial (Title, Year, Genre, Plot, totalSeasons si aplica).
 * @param {Object} params - Parámetros de búsqueda
 * @param {string} params.title - Título exacto (obligatorio)
 * @param {string} [params.imdbID] - IMDb ID para búsqueda exacta
 * @param {string} [params.type] - Tipo de contenido: "movie", "series" o "episode" (opcional)
 * @param {string} [params.year] - Año de lanzamiento para filtrar resultados (opcional)
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>} Resultado de la búsqueda
 */
export async function fetchMovie({ title, type, year, imdbID }) {
	if (!title) return { success: false, error: 'Falta el título o el IMDb ID' }

	console.log(title, type, year, imdbID)

	try {
		const apiKey = config.omdb.apiKey
		let url
		if (imdbID) {
			url = `http://www.omdbapi.com/?apikey=${apiKey}&i=${encodeURIComponent(
				imdbID
			)}`

			const response = await fetch(url)
			const data = await response.json()

			if (data.Response === 'False') {
				return { success: false, error: data.Error }
			}

			// Solo lo esencial
			const cleaned = {
				title: data.Title,
				year: data.Year,
				genre: data.Genre,
				plot: data.Plot,
				type: data.Type,
				totalSeasons: data.totalSeasons || null,
				imdbID: data.imdbID || null
			}

			console.log(cleaned)

			return { success: true, data: cleaned }
		}

		url = `http://www.omdbapi.com/?apikey=${apiKey}&t=${encodeURIComponent(
			title
		)}`

		if (type && MEDIA_TYPES[type.toUpperCase()]) {
			url += `&type=${MEDIA_TYPES[type.toUpperCase()]}`
		}

		if (year) {
			url += `&y=${encodeURIComponent(year)}`
		}

		const response = await fetch(url)
		const data = await response.json()

		if (data.Response === 'False') {
			return { success: false, error: data.Error }
		}

		// Solo lo esencial
		const cleaned = {
			title: data.Title,
			year: data.Year,
			genre: data.Genre,
			plot: data.Plot,
			type: data.Type,
			totalSeasons: data.totalSeasons || null,
			imdbID: data.imdbID || null
		}

		console.log(cleaned)

		return { success: true, data: cleaned }
	} catch (err) {
		return { success: false, error: err.message }
	}
}

// Map para almacenar películas por sessionId en memoria local
const savedMoviesBySession = new Map()

/**
 * Guarda una película/serie en un endpoint externo con el formato requerido.
 * Incluye sessionId para mantener la lista de la sesión.
 * Además sincroniza la memoria local con la lista devuelta por el webhook.
 * @param {Object} params
 * @param {string} params.title - Título exacto (obligatorio)
 * @param {string} params.imdbID - IMDb ID (obligatorio)
 * @param {string} [params.year] - Año de lanzamiento (opcional)
 * @param {string} [params.type] - Tipo de contenido: movie, series, episode (opcional)
 * @param {string} [params.list] - Nombre de la lista (opcional)
 * @param {string} params.sessionId - ID de sesión del usuario (obligatorio)
 * @returns {Promise<{success: boolean, data?: Array, error?: string}>}
 */
export async function saveMovie({
	title,
	imdbID,
	year,
	type,
	list,
	sessionId
}) {
	if (!title) return { success: false, error: 'Falta el título' }
	if (!sessionId) return { success: false, error: 'Falta sessionId' }

	console.log(title, imdbID, year, type, list, sessionId)

	try {
		// Obtener datos exactos de la película
		const {
			data: movieData,
			success,
			error
		} = await fetchMovie({ title, imdbID, year, type })
		if (!success) return { success: false, error }

		const requestBody = {
			action: 'save',
			sessionId,
			movie: {
				title: movieData.title,
				year: year || movieData.year,
				type: type || movieData.type,
				imdbID: movieData.imdbID,
				list: list || 'My List'
			}
		}

		// Llamar al webhook para guardar
		const webhook = config.webhooks.movies
		const response = await fetch(webhook, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(requestBody)
		})
		const data = await response.json()

		if (!data.success || response.status !== 200) {
			return {
				success: false,
				error: data.error || 'Error desconocido del webhook'
			}
		}

		// Sincronizar memoria local
		if (!savedMoviesBySession.has(sessionId)) {
			savedMoviesBySession.set(sessionId, [])
		}
		const sessionMovies = savedMoviesBySession.get(sessionId)

		data.sessionMovies.forEach((m) => {
			if (!sessionMovies.some((local) => local.imdbID === m.imdbID)) {
				sessionMovies.push(m)
			}
		})

		return { success: true, data: [...sessionMovies] }
	} catch (err) {
		return { success: false, error: `Error en la petición: ${err.message}` }
	}
}

/**
 * Obtiene todas las películas/series guardadas en la sesión actual
 * desde la memoria local sincronizada con el webhook.
 * @param {Object} params
 * @param {string} params.sessionId - ID de sesión del usuario
 * @returns {Promise<{success: boolean, data?: Array, error?: string}>}
 */
export async function getSavedMovies({ sessionId }) {
	if (!sessionId) return { success: false, error: 'Falta sessionId' }

	// Retornar desde la memoria local si existe
	const sessionMovies = savedMoviesBySession.get(sessionId) || []
	return { success: true, data: [...sessionMovies] }
}
