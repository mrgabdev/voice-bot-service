import express from 'express'
import multer from 'multer'
import {
	getChatInfo,
	movieHandler,
	movieHandlerText
} from '../controllers/botController.js'
const upload = multer({ dest: 'uploads/' })

const router = express.Router()

// Ruta POST /movie - Maneja las interacciones con el bot
router.post('/', upload.single('file'), movieHandler)

// Ruta POST /movie/text - Maneja las interacciones de texto con el bot
router.post('/text', movieHandlerText)

// Ruta GET /chat - Información de la API
router.get('/', getChatInfo)

// Ruta para audio usando Multer
// router.post('/audio', upload.single('file'), movieAudioHandler)

export default router
