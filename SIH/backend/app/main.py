from fastapi import FastAPI, APIRouter
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="ArtisanConnect API",
    version="1.0.0"
)

# CORS configuration for local development
origins = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.routers import users, artisans, categories, products, product_images, auth, admin

api_router = APIRouter(prefix="/api")

@api_router.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "ArtisanConnect API is running"
    }

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(artisans.router)
api_router.include_router(categories.router)
api_router.include_router(products.router)
api_router.include_router(product_images.router)
api_router.include_router(admin.router)


app.include_router(api_router)
