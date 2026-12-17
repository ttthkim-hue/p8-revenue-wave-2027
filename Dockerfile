FROM node:22-slim

WORKDIR /app
COPY LICENSE ./
COPY agentbill-apify-mcp/package.json ./
RUN npm install --omit=dev
COPY agentbill-apify-mcp/dist ./dist
COPY agentbill-apify-mcp/mcp_core.mjs agentbill-apify-mcp/stdio.mjs ./

ENTRYPOINT ["node", "/app/stdio.mjs"]
