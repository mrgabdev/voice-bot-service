import {
	fetchMoviesFunctionDeclaration,
	fetchMovieFunctionDeclaration,
	saveMovieFunctionDeclaration,
	getSavedMoviesFunctionDeclaration
} from '../declarations/omdbDeclarations.js'

// Configuración de herramientas para GenAI
export const omdbToolsConfig = {
	tools: [
		{
			functionDeclarations: [
				fetchMoviesFunctionDeclaration,
				fetchMovieFunctionDeclaration,
				saveMovieFunctionDeclaration,
				getSavedMoviesFunctionDeclaration
			]
		}
	]
}

// Mapeo de nombres de funciones a handlers (para el executor)
export const OMDB_FUNCTION_NAMES = {
	FETCH_MOVIES: 'fetch_movies',
	FETCH_MOVIE: 'fetch_movie',
	SAVE_MOVIE: 'save_movie',
	GET_SAVED_MOVIES: 'get_saved_movies'
}
