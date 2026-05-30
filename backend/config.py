"""Central config — loads .env once, before anything else imports env vars."""
import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
BUTTONDOWN_API_KEY = os.environ.get("BUTTONDOWN_API_KEY", "")
JWT_SECRET = os.environ.get("JWT_SECRET", "")
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@igniise.com").lower()
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")
