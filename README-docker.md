# Voice Bot Service - Docker 🎤🐳

API backend para el Voice Bot que integra Google Generative AI con búsqueda de películas OMDB.

## 🚀 Ejecución rápida

```bash
# Construir y ejecutar
docker compose up --build

# El API estará disponible en:
# http://localhost:3000
```

## 📋 Comandos básicos

```bash
# Solo construir
docker build -t voice-bot-service .

# Ejecutar contenedor con variables de entorno
docker run -p 3000:3000 --env-file .env voice-bot-service

# Ver logs
docker compose logs -f voice-bot-service

# Parar
docker compose down
```

## 🔧 Variables de entorno requeridas

Antes de ejecutar, asegúrate de tener un archivo `.env` con:

```env
# Google Generative AI
GEMINI_API_KEY=tu_api_key_aqui

# OMDB API
OMDB_API_KEY=tu_omdb_key_aqui

# Configuración del servidor
PORT=3000
NODE_ENV=production

# Opcional: Webhook para notificaciones
MOVIE_WEBHOOK=https://tu-webhook-url.com
```

## 📡 Endpoints disponibles

Una vez ejecutándose, puedes probar:

```bash
# Healthcheck
curl http://localhost:3000/

# Procesar audio (requiere archivo)
curl -X POST http://localhost:3000/movie \
  -F "file=@audio.webm" \
  -F "sessionId=test123"

# Procesar texto
curl -X POST http://localhost:3000/movie/text \
  -H "Content-Type: application/json" \
  -d '{"text":"Tell me about Inception","sessionId":"test123"}'
```

## ⚡ Desarrollo local

Para desarrollo, es mejor usar directamente:

```bash
npm install
npm run dev  # Puerto 3000 con --watch
```

## 🔍 Estructura del contenedor

```
/app/
├── index.js           # Servidor Express principal
├── config/           # Configuración y herramientas
├── controllers/      # Controladores del API
├── routes/          # Rutas de Express
├── services/        # Servicios (GenAI, OMDB)
├── uploads/         # Directorio para archivos temporales
└── package.json     # Dependencias Node.js
```

## 🐛 Troubleshooting

**Error de API Keys:**

```bash
# Verificar que las variables estén cargadas
docker compose logs voice-bot-backend
```

**Error de puertos:**

```bash
# Verificar que el puerto 3000 esté libre
lsof -i :3000
```

**Error de uploads:**

```bash
# Verificar permisos del directorio uploads
docker exec -it <container_id> ls -la /app/uploads
```
