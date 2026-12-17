FROM node:22-slim

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY dist ./dist
COPY mcp_core.mjs server.mjs stdio.mjs ./

EXPOSE 4321
CMD ["node", "server.mjs"]
