# Usar Node.js como imagen base
FROM node:current-alpine3.21

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de Node.js
RUN npm ci && npm cache clean --force

# Copiar código fuente
COPY . .

# Crear directorio para uploads
RUN mkdir -p uploads && chmod 755 uploads

# Exponer puerto del backend
EXPOSE 3000

# Comando para ejecutar el servidor Express
CMD ["npm", "start"]
