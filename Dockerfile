FROM python:3.11-slim

WORKDIR /app
COPY LICENSE mcp_stdio_server.py /app/

ENV PYTHONUNBUFFERED=1
ENTRYPOINT ["python", "-u", "/app/mcp_stdio_server.py"]
