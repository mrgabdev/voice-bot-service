# Voice Bot Service

## 🚀 Stack Técnico

- **Backend**: Node.js + Express.js
- **IA**: Google Gemini API con Function Calling
- **APIs**: OMDB para películas, Multer para audio
- **Arquitectura**: Modular (Controllers/Services/Routes)

## ⚡ Instalación Rápida

```bash
cd voice-bot-service
npm install
cp .env.example .env  # Configurar API keys
node --watch index.js  # Desarrollo
```

## 🔧 Variables de Entorno

```env
GENAI_API_KEY=tu_google_ai_api_key
OMDB_API_KEY=tu_omdb_api_key
MOVIE_WEBHOOK=https://webhook-url.com
PORT=3000
NODE_ENV=development
```

## �️ Arquitectura

```
voice-bot-service/
├── controllers/     # Lógica de negocio
├── services/       # GenAI + OMDB APIs
├── routes/         # Express routes
├── config/         # Configuraciones
├── declarations/   # Function calling definitions
└── uploads/        # Archivos temporales
```

## � Funcionalidades Principales

### Google Gemini Function Calling

- **fetchMovies**: Búsqueda múltiple por criterios
- **fetchMovie**: Detalles específicos por IMDB ID
- **saveMovie**: Guardar en favoritos
- **getSavedMovies**: Recuperar favoritos

### Procesamiento de Audio

- Upload de archivos con Multer
- Transcripción automática
- Respuesta contextual con IA

### Webhook Integration

El sistema incluye webhook para guardar películas:

```javascript
// Configuración de webhook
MOVIE_WEBHOOK=https://your-webhook-endpoint.com

// Payload enviado al guardar película
{
  "action": "save",
  "sessionId": "user123",
  "movie": {
    "title": "Inception",
    "year": "2010",
    "type": "movie",
    "imdbID": "tt1375666",
    "list": "My List"
  }
}

```

## 🌐 API Endpoints

### `POST /api/movie`

Procesa audio y responde con información de películas usando IA.

```bash
curl -X POST http://localhost:3000/api/movie \
  -F "audio=@audio.webm" \
  -F "sessionId=user123"
```

### `POST /api/movie/text`

Procesa texto directamente sin audio.

```bash
curl -X POST http://localhost:3000/api/movie/text \
  -H "Content-Type: application/json" \
  -d '{"text":"Tell me about Inception","sessionId":"test123"}'
```

### `GET /health`

Health check del servicio.

```json
{
	"status": "OK",
	"services": { "genAI": true }
}
```

## � Implementación Técnica

### Flujo Principal

1. **Audio Upload** → Multer procesa archivo
2. **IA Transcription** → Google Gemini transcribe
3. **Function Calling** → IA determina función OMDB necesaria
4. **Movie Search** → OMDB API ejecuta búsqueda
5. **Response** → IA genera respuesta contextual
6. **Webhook** → Notificación opcional a endpoint externo

### Ejemplo de Función IA

```javascript
// declarations/omdbDeclarations.js
export const fetchMoviesDeclaration = {
	name: 'fetchMovies',
	description: 'Search for movies using OMDB API',
	parameters: {
		type: 'object',
		properties: {
			searchTerm: { type: 'string' },
			year: { type: 'string' },
			type: { enum: ['movie', 'series', 'episode'] }
		}
	}
}
```

### Manejo de Errores

- Historial corrupto → Auto-limpieza
- API rate limits → Retry logic
- Audio inválido → Fallback a texto

---

**Stack**: Node.js | Express | Google Gemini | OMDB API | Multer  
**Patterns**: MVC | Function Calling | Error Recovery | Webhook Integration
