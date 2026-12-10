# ---------- API Dockerfile ----------
FROM python:3.12-slim

WORKDIR /app

# System deps (needed for some ML libraries)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc g++ \
    && rm -rf /var/lib/apt/lists/*

# Install Python deps first (better layer caching)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy code (respects .dockerignore)
COPY src/ ./src/
COPY scripts/ ./scripts/
COPY models/ ./models/

# Data is NOT copied — generated at build time
RUN python scripts/generate_data.py

EXPOSE 8000

# Start API
CMD ["python", "scripts/run_api.py"]
