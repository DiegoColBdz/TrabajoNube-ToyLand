FROM python:3.11-slim

WORKDIR /app

# Instalar dependencias
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar código
COPY app.py .
COPY .env .

# Puerto que expone
EXPOSE 5000

# Usuario no-root (requerido por OpenShift)
RUN useradd -m -u 1001 appuser && chown -R appuser:appuser /app
USER 1001

# Comando para ejecutar
CMD ["python", "app.py"]