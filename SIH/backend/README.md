# ArtisanConnect Backend

## 1. Backend Purpose
This backend serves as the foundation for the ArtisanConnect platform, providing APIs for artisans, buyers, and administrators. It connects to a PostgreSQL database hosted on Supabase and handles all business logic, authentication, and data operations for the frontend portals.

## 2. Python Version
Python 3.10+ is recommended for compatibility with FastAPI, SQLAlchemy 2.0, and newer typing features.

## 3. Installation Instructions

Navigate to the backend directory:
```bash
cd backend
```

## 4. Virtual Environment Setup
It is highly recommended to use a virtual environment.

Windows:
```bash
python -m venv .venv
.venv\Scripts\activate
```

Mac/Linux:
```bash
python3 -m venv .venv
source .venv/bin/activate
```

## 5. Dependency Installation
Once the virtual environment is activated, install the requirements:
```bash
pip install -r requirements.txt
```

## 6. Environment Variable Setup
Copy the example environment variables file and configure your database string:
```bash
cp .env.example .env
```
Update the `.env` file with your actual `DATABASE_URL`.

## 7. How to Start FastAPI
Start the Uvicorn ASGI server with live reloading. To allow LAN access from other laptops, bind to 0.0.0.0:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
By default, this will start the server on `http://0.0.0.0:8000` (accessible via `localhost` and your LAN IP).

## 8. Health Endpoint
To check if the API is running correctly, visit the health endpoint:
```
http://127.0.0.1:8000/api/health
```
Expected response:
```json
{
  "status": "ok",
  "message": "ArtisanConnect API is running"
}
```

## 9. Swagger Documentation URL
FastAPI automatically generates interactive API documentation. Once the server is running, you can view it here:
- **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)
- **OpenAPI JSON**: [http://127.0.0.1:8000/openapi.json](http://127.0.0.1:8000/openapi.json)
