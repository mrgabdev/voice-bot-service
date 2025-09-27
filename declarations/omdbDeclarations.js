import { Type } from '@google/genai'

// --- 1. Search multiple results (all matches) ---
export const fetchMoviesFunctionDeclaration = {
	name: 'fetch_movies',
	description:
		'Search for all matching movies, series, or episodes based on a name or keyword, and optionally by year. ' +
		'Use this when the user says things like: "Find movies of Gantz", ' +
		'"Show me all Spider-Man series", ' +
		'"Find horror movies from 2020", ' +
		'"Find episodes of Friends", or ' +
		'"Give me all matches with Batman".',
	parameters: {
		type: Type.OBJECT,
		properties: {
			title: {
				type: Type.STRING,
				description:
					'Name or keyword to search for. For example: "Gantz" or "Spider-Man". Do not include the year or parentheses.'
			},
			year: {
				type: Type.STRING,
				description:
					'Optional: filter results by release year. For example: "2024", "2004", etc.'
			},
			type: {
				type: Type.STRING,
				enum: ['movie', 'series', 'episode'],
				description:
					'Optional: filter by content type. "movie" for movies, "series" for series, "episode" for individual episodes. If not provided, search across all types.',
				default: 'movie'
			}
		},
		required: ['title']
	}
}

// --- 2. Get an exact result (exact title) ---
export const fetchMovieFunctionDeclaration = {
	name: 'fetch_movie',
	description:
		'Retrieve detailed information of a specific movie, series, or episode using its exact name, and optionally the release year or selection from a list. ' +
		'Use this when the user says things like: "Tell me the details of Gantz: O", ' +
		'"Show me the info for Spider-Man: No Way Home", ' +
		'"I want the synopsis of The Matrix (1999)", ' +
		'"Give me the information of this movie", or ' +
		'"Show me the details of this series".',
	parameters: {
		type: Type.OBJECT,
		properties: {
			imdbID: {
				type: Type.STRING,
				description:
					'Unique identifier of the movie, series, or episode in IMDb. For example: "tt6791234".'
			},
			title: {
				type: Type.STRING,
				description:
					'Exact name or title you want to search for. For example: "Spider-Man: No Way Home". Do not include parentheses.'
			},
			year: {
				type: Type.STRING,
				description:
					'Optional: filter by release year. For example: "2021", "2004", etc.'
			},
			type: {
				type: Type.STRING,
				enum: ['movie', 'series', 'episode'],
				description:
					'Optional: specify if you are searching for a movie, series, or episode. If not provided, search across all types.',
				default: 'movie'
			}
		},
		required: ['title']
	}
}

// --- 3. Save a selected movie, series, or episode ---
export const saveMovieFunctionDeclaration = {
	name: 'save_movie',
	description:
		'Save or store the information of a movie, series, or episode to an external endpoint based on its exact title or IMDb ID. ' +
		'Use this when the user says things like: "Save this movie", ' +
		'"Add Spider-Man to my list", ' +
		'"Put Gantz in favorites", ' +
		'"I want to save this series for later", or ' +
		'"Add this movie to my watchlist".',
	parameters: {
		type: Type.OBJECT,
		properties: {
			imdbID: {
				type: Type.STRING,
				description:
					'Unique identifier of the movie, series, or episode in IMDb. For example: "tt6791234".'
			},
			title: {
				type: Type.STRING,
				description:
					'Exact title of the movie, series, or episode you want to save. For example: "Gantz: O".'
			},
			year: {
				type: Type.STRING,
				description:
					'Optional: release year of the movie, series, or episode. For example: "2016".'
			},
			type: {
				type: Type.STRING,
				enum: ['movie', 'series', 'episode'],
				description:
					'Optional: type of content. "movie" for movies, "series" for series, "episode" for individual episodes.',
				default: 'movie'
			},
			list: {
				type: Type.STRING,
				description:
					'Optional: name of the list to save the content to. For example: "watch later", "favorites", etc.'
			}
		},
		required: ['title']
	}
}

// --- 4. Show saved movies/series list ---
export const getSavedMoviesFunctionDeclaration = {
	name: 'get_saved_movies',
	description:
		'Display all movies, series, or episodes saved in the current session list. ' +
		'Use this when the user says things like: "What movies do I have saved?", ' +
		'"Show me all the movies I have saved so far", ' +
		'"Show me my saved movies list", ' +
		'"I want to see what I have in favorites", or ' +
		'"Remind me what I saved in this session".',
	parameters: {
		type: Type.OBJECT,
		properties: {
			list: {
				type: Type.STRING,
				description:
					'Optional: filter results by list name (for example: "favorites", "watch later"). If not provided, show all saved movies in the session.'
			}
		},
		required: []
	}
}
