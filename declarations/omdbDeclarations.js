import { Type } from '@google/genai'

// --- 1. Buscar múltiples resultados (todas las coincidencias) ---
export const fetchMoviesFunctionDeclaration = {
	name: 'fetch_movies',
	description:
		'Busca todas las coincidencias de películas, series o episodios a partir de un nombre o palabra clave, y opcionalmente un año. ' +
		'Úsala cuando el usuario diga cosas como: "Búscame películas de Gantz", ' +
		'"Quiero todas las series de Spider-Man", ' +
		'"Muéstrame películas de terror del 2020", ' +
		'"Encuentra episodios de Friends", o ' +
		'"Dame todas las coincidencias con Batman".',
	parameters: {
		type: Type.OBJECT,
		properties: {
			title: {
				type: Type.STRING,
				description:
					'Nombre o palabra clave para buscar. Por ejemplo: "Gantz" o "Spider-Man". No es necesario incluir el año ni paréntesis.'
			},
			year: {
				type: Type.STRING,
				description:
					'Opcional: filtra los resultados por año de lanzamiento. Puedes decir "2024", "2004", etc.'
			},
			type: {
				type: Type.STRING,
				enum: ['movie', 'series', 'episode'],
				description:
					'Opcional: filtra por tipo de contenido. "movie" para películas, "series" para series, "episode" para episodios individuales. Si no se indica, se buscará en todos los tipos.',
				default: 'movie'
			}
		},
		required: ['title']
	}
}

// --- 2. Obtener un resultado exacto (título exacto) ---
export const fetchMovieFunctionDeclaration = {
	name: 'fetch_movie',
	description:
		'Busca la información detallada de una película, serie o episodio específico usando su nombre exacto, y opcionalmente el año de lanzamiento o la selección que realices si es que se mostro una lista. ' +
		'Úsala cuando el usuario diga cosas como: "Dime los detalles de Gantz: O", ' +
		'"Muéstrame la ficha de Spider-Man: No Way Home", ' +
		'"Quiero la sinopsis de Matrix de 1999", ' +
		'"Dame la información de esta película", o ' +
		'"Enséñame los detalles de esta serie".',
	parameters: {
		type: Type.OBJECT,
		properties: {
			imdbID: {
				type: Type.STRING,
				description:
					'Identificador único de la película, serie o episodio en IMDb. Por ejemplo: "tt6791234".'
			},
			title: {
				type: Type.STRING,
				description:
					'Nombre o título exacto que quieres buscar. Por ejemplo: "Spider-Man: No Way Home". No es necesario incluir paréntesis.'
			},
			year: {
				type: Type.STRING,
				description:
					'Opcional: filtra el contenido por año de lanzamiento. Por ejemplo, "2021", "2004", etc.'
			},
			type: {
				type: Type.STRING,
				enum: ['movie', 'series', 'episode'],
				description:
					'Opcional: especifica si buscas una película, serie o episodio. Si no se indica, se buscará en todos los tipos.',
				default: 'movie'
			}
		},
		required: ['title']
	}
}

// --- 3. Guardar una película, serie o episodio seleccionado ---
export const saveMovieFunctionDeclaration = {
	name: 'save_movie',
	description:
		'Guarda o Almacena la información de una película, serie o episodio en un endpoint externo según el título exacto o el imdbID. ' +
		'Úsala cuando el usuario diga cosas como: "Guarda esta película", ' +
		'"Agrega Spider-Man a mi lista", ' +
		'"Pon Gantz en favoritos", ' +
		'"Quiero guardar esta serie para después", o ' +
		'"Añade esta película a mi lista de ver más tarde".',
	parameters: {
		type: Type.OBJECT,
		properties: {
			imdbID: {
				type: Type.STRING,
				description:
					'Identificador único de la película, serie o episodio en IMDb. Por ejemplo: "tt6791234".'
			},
			title: {
				type: Type.STRING,
				description:
					'Título exacto de la película, serie o episodio que quieres guardar. Por ejemplo: "Gantz: O".'
			},
			year: {
				type: Type.STRING,
				description:
					'Opcional: año de lanzamiento de la película, serie o episodio. Por ejemplo: "2016".'
			},
			type: {
				type: Type.STRING,
				enum: ['movie', 'series', 'episode'],
				description:
					'Opcional: tipo de contenido. "movie" para películas, "series" para series, "episode" para episodios individuales.',
				default: 'movie'
			},
			list: {
				type: Type.STRING,
				description:
					'Opcional: nombre de la lista donde guardar el contenido. Por ejemplo: "ver más tarde", "favoritos", etc.'
			}
		},
		required: ['title']
	}
}

// --- 4. Mostrar lista de películas/series guardadas ---
export const getSavedMoviesFunctionDeclaration = {
	name: 'get_saved_movies',
	description:
		'Muestra todas las películas, series o episodios guardados en la lista de la sesión actual. ' +
		'Úsala cuando el usuario pida cosas como: "¿Qué películas tengo guardadas?", ' +
		'"Muéstrame todas las películas que he guardado hasta ahora", ' +
		'"Enséñame la lista de mis películas guardadas", ' +
		'"Quiero ver qué películas tengo en favoritos", o ' +
		'"Recuérdame qué guardé en esta sesión".',
	parameters: {
		type: Type.OBJECT,
		properties: {
			list: {
				type: Type.STRING,
				description:
					'Opcional: filtra los resultados por el nombre de la lista (por ejemplo: "favoritos", "ver más tarde"). Si no se indica, se muestran todas las películas guardadas en la sesión.'
			}
		},
		required: []
	}
}
