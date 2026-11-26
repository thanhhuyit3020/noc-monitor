FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    NOC_HOST=0.0.0.0 \
    NOC_PORT=6969 \
    NOC_DATA_DIR=/app/data

WORKDIR /app

COPY requirements.txt ./requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

COPY noc ./noc
COPY run_server.py ./run_server.py

RUN mkdir -p /app/data

EXPOSE 6969

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "from urllib.request import urlopen; raise SystemExit(0 if urlopen('http://127.0.0.1:6969/api/health', timeout=3).status == 200 else 1)"

CMD ["python", "run_server.py"]

