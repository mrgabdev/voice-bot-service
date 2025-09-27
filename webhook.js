// Codigo que use para guardar peliculas en memoria por sessionId en pipedream.com (Aunquen no dura mucho tiempo el webhook activo)

const savedMoviesBySession = new Map()

export default defineComponent({
	async run({ steps, $ }) {
		const { action, sessionId, movie } = steps.trigger.event.body

		if (!sessionId) {
			return $.respond({
				status: 400,
				headers: { 'Content-Type': 'application/json' },
				body: { error: 'Falta sessionId' }
			})
		}

		// Guardar
		if (action === 'save') {
			if (!movie?.title) {
				return $.respond({
					status: 400,
					headers: { 'Content-Type': 'application/json' },
					body: { error: 'Falta título de la película' }
				})
			}

			if (!savedMoviesBySession.has(sessionId)) {
				savedMoviesBySession.set(sessionId, [])
			}
			const sessionMovies = savedMoviesBySession.get(sessionId)

			// Evitar duplicados
			if (!sessionMovies.find((m) => m.imdbID === movie.imdbID)) {
				sessionMovies.push(movie)
				savedMoviesBySession.set(sessionId, sessionMovies)
			}

			return $.respond({
				status: 200,
				headers: { 'Content-Type': 'application/json' },
				body: { success: true, sessionMovies }
			})
		}

		// Acción no soportada
		return $.respond({
			status: 400,
			headers: { 'Content-Type': 'application/json' },
			body: { error: 'Acción no soportada' }
		})
	}
})
