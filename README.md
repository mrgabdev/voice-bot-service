# 🎤 Voice Bot Service

Un servicio backend modular que combina **Google Generative AI** con **búsqueda de películas OMDB** para crear un chatbot inteligente con capacidades de procesamiento de voz y búsqueda de contenido multimedia.

## 📋 Tabla de Contenidos

- [Características](#características)
- [Arquitectura](#arquitectura)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Uso](#uso)
- [API Endpoints](#api-endpoints)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Funciones de IA](#funciones-de-ia)
- [Desarrollo](#desarrollo)
- [Troubleshooting](#troubleshooting)

## ✨ Características

### 🤖 **Inteligencia Artificial**

- **Google Gemini Integration**: Conversaciones naturales con IA avanzada
- **Function Calling**: Ejecución de funciones específicas durante la conversación
- **Recuperación automática**: Manejo inteligente de errores de historial corrupto
- **Gestión de conversación**: Limpieza automática de historiales largos

### 🎬 **Búsqueda de Películas**

- **OMDB API Integration**: Acceso a amplia base de datos de películas
- **Búsqueda múltiple**: Por título, año, tipo (movie/series/episode)
- **Gestión de favoritos**: Guardar y recuperar películas preferidas
- **Información detallada**: Plots, ratings, cast, y más

### 🎵 **Procesamiento de Audio**

- **Carga de archivos**: Soporte para múltiples formatos de audio
- **Procesamiento en tiempo real**: Transcripción y respuesta instantánea
- **Multer integration**: Manejo seguro de archivos multimedia

### 🏗️ **Arquitectura Modular**

- **Separación de responsabilidades**: Controllers, Services, Routes
- **Configuración centralizada**: Variables de entorno y configuraciones
- **Tipado fuerte**: Constantes y enumeraciones para eliminar magic strings
- **CORS configurable**: Desarrollo y producción separados

## 🏛️ Arquitectura

```
voice-bot-service/
├── 📁 config/              # Configuraciones centralizadas
│   ├── config.js           # Configuración principal y validación
│   └── omdbToolsConfig.js  # Configuración específica de OMDB
├── 📁 controllers/         # Lógica de negocio
│   └── botController.js    # Controlador principal del bot
├── 📁 declarations/        # Definiciones de funciones para IA
│   └── omdbDeclarations.js # Declaraciones de funciones OMDB
├── 📁 routes/              # Definición de rutas HTTP
│   └── botRoutes.js        # Rutas del chatbot
├── 📁 services/            # Servicios de datos y APIs
│   ├── genAIService.js     # Servicio de Google Generative AI
│   └── omdbService.js      # Servicio de OMDB API
├── 📁 uploads/             # Archivos temporales de audio
├── 📄 index.js             # Punto de entrada del servidor
├── 📄 package.json         # Dependencias y scripts
└── 📄 .env.example         # Plantilla de variables de entorno
```

## 🚀 Instalación

### Prerequisitos

- **Node.js** >= 18.0.0
- **npm** >= 8.0.0
- **Google AI API Key** (Gemini)
- **OMDB API Key**

### Pasos de Instalación

1. **Clonar y navegar al directorio**

```bash
cd voice-bot-service
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno**

```bash
cp .env.example .env
# Editar .env con tus API keys
```

4. **Iniciar el servidor**

```bash
# Desarrollo con auto-reload
node --watch index.js

# O modo normal
npm start
```

## ⚙️ Configuración

### Variables de Entorno Requeridas

Crea un archivo `.env` basado en `.env.example`:

```env
# Google Generative AI
GENAI_API_KEY=tu_google_ai_api_key_aquí

# OMDB API
OMDB_API_KEY=tu_omdb_api_key_aquí

# Configuración del Servidor
PORT=3000
NODE_ENV=development
```

### Obtener API Keys

#### 🔑 Google AI API Key

1. Visita [Google AI Studio](https://aistudio.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Genera una API Key
4. Copia la key a tu archivo `.env`

#### 🎬 OMDB API Key

1. Visita [OMDb API](http://www.omdbapi.com/apikey.aspx)
2. Regístrate para una API Key gratuita
3. Confirma tu email
4. Copia la key a tu archivo `.env`

## 💻 Uso

### Iniciando el Servidor

```bash
# Desarrollo con hot reload
node --watch index.js

# Producción
NODE_ENV=production node index.js
```

### Verificación de Estado

```bash
# Health check
curl http://localhost:3000/health

# Info del servidor
curl http://localhost:3000/
```

## 🛠️ API Endpoints

### **POST** `/api/movie`

Procesa audio y responde con información de películas usando IA.

**Content-Type:** `multipart/form-data`

**Body:**

```
audio: [archivo de audio]
```

**Response:**

```json
{
	"response": "Encontré 'Inception' (2010). Es una película de ciencia ficción dirigida por Christopher Nolan..."
}
```

**Ejemplo con curl:**

```bash
curl -X POST http://localhost:3000/api/movie \
  -F "audio=@mi_audio.wav"
```

### **GET** `/health`

Endpoint de monitoreo del servicio.

**Response:**

```json
{
	"status": "OK",
	"timestamp": "2025-09-26T07:28:49.129Z",
	"services": {
		"genAI": true
	}
}
```

### **GET** `/`

Información general del servicio.

**Response:**

```json
{
	"message": "Voice Bot Service API",
	"version": "1.0.0",
	"status": {
		"genAI": "Conectado"
	},
	"endpoints": {
		"/api/movie": "Movie search and chat with bot"
	}
}
```

## 📁 Estructura del Proyecto

### **Controllers** (`/controllers/`)

```javascript
// botController.js - Lógica principal del bot
export const getMovie = async (req, res) => {
	// Procesa audio y genera respuestas con IA
}
```

### **Services** (`/services/`)

```javascript
// genAIService.js - Integración con Google AI
export const generateResponseWithFunctions = async (audioPath) => {
	// Transcribe audio y genera respuesta usando function calling
}

// omdbService.js - Integración con OMDB API
export const searchMovies = async (title, year, type) => {
	// Busca películas en la base de datos OMDB
}
```

### **Routes** (`/routes/`)

```javascript
// botRoutes.js - Definición de endpoints
router.post('/', upload.single('audio'), getMovie)
```

### **Config** (`/config/`)

```javascript
// config.js - Configuración centralizada
export const config = {
	genAI: { apiKey: process.env.GENAI_API_KEY },
	omdb: { apiKey: process.env.OMDB_API_KEY },
	server: { port: process.env.PORT || 3000 }
}
```

## 🧠 Funciones de IA

El sistema utiliza **Google Gemini Function Calling** para ejecutar funciones específicas:

### **fetchMovies**

Busca múltiples películas por criterios.

```javascript
// Ejemplo: "Busca películas de Batman del 2008"
{
  "name": "fetchMovies",
  "parameters": {
    "searchTerm": "Batman",
    "year": "2008",
    "type": "movie"
  }
}
```

### **fetchMovie**

Obtiene información detallada de una película específica.

```javascript
// Ejemplo: "Dame más detalles sobre Inception"
{
  "name": "fetchMovie",
  "parameters": {
    "imdbID": "tt1375666"
  }
}
```

### **saveMovie**

Guarda una película en favoritos.

```javascript
// Ejemplo: "Guarda esta película en mis favoritos"
{
  "name": "saveMovie",
  "parameters": {
    "imdbID": "tt1375666"
  }
}
```

### **getSavedMovies**

Recupera películas guardadas en favoritos.

```javascript
// Ejemplo: "Muéstrame mis películas favoritas"
{
  "name": "getSavedMovies",
  "parameters": {}
}
```

## 🔧 Desarrollo

### Scripts Disponibles

```bash
# Desarrollo con auto-reload
node --watch index.js

# Linting (si tienes ESLint configurado)
npm run lint

# Testing (configurar primero)
npm test
```

### Agregando Nuevas Funciones

1. **Definir la función** en `/declarations/`

```javascript
export const nuevaFuncionDeclaration = {
	name: 'nuevaFuncion',
	description: 'Descripción de la nueva función',
	parameters: {
		type: 'object',
		properties: {
			parametro: {
				type: 'string',
				description: 'Descripción del parámetro'
			}
		}
	}
}
```

2. **Implementar la lógica** en `/services/`

```javascript
export const nuevaFuncion = async (parametro) => {
	// Lógica de la función
	return resultado
}
```

3. **Agregar al controlador** en `/controllers/`

```javascript
case 'nuevaFuncion':
  return await nuevaFuncion(args.parametro)
```

### Configuración de CORS

```javascript
// config/config.js
export const config = {
	cors: {
		development: {
			origin: ['http://localhost:5173', 'http://localhost:3000'],
			credentials: true
		},
		production: {
			origin: process.env.ALLOWED_ORIGINS?.split(',') || [],
			credentials: true
		}
	}
}
```

## 🐛 Troubleshooting

### Problemas Comunes

#### **Error: API Key no configurada**

```bash
❌ Error: GENAI_API_KEY no está configurada
```

**Solución:** Verifica que tu archivo `.env` tenga las API keys correctas.

#### **Error: CORS bloqueado**

```bash
❌ Access blocked by CORS policy
```

**Solución:** Agrega tu dominio frontend a la configuración de CORS en `config/config.js`.

#### **Error: Cannot find module**

```bash
❌ Error: Cannot find module './services/...'
```

**Solución:** Verifica que todos los imports usen rutas relativas correctas y extensión `.js`.

#### **Error: Historial de conversación corrupto**

```bash
❌ GenAI API Error: Invalid conversation history
```

**Solución:** El sistema se auto-recupera limpiando el historial. Si persiste, reinicia el servidor.

### Logs Útiles

El servidor genera logs informativos:

```bash
🚀 Server running on port 3000
🌍 Environment: development
📍 API Base: http://localhost:3000/api
🔒 CORS: Abierto
🤖 GenAI Status: ✅ Ready
```

---

## 🏷️ Versión

**Versión actual:** 1.0.0

**Última actualización:** Septiembre 2025

---

_¡Disfruta construyendo con Voice Bot Service! 🎤🤖_
