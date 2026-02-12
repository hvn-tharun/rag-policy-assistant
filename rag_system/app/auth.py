"""JWT Authentication and User Management."""

import os
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from jose import JWTError, jwt
import bcrypt
from fastapi import HTTPException, status
from pydantic import BaseModel
import json
from pathlib import Path

# JWT Configuration
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-this-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours


class User(BaseModel):
    """User model."""
    user_id: str
    email: str
    name: str
    role: str  # "admin" or "user"
    hashed_password: str
    created_at: str


class UserInDB(User):
    """User model with password."""
    pass


class TokenData(BaseModel):
    """Token payload data."""
    email: Optional[str] = None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))


def get_password_hash(password: str) -> str:
    """Hash a password."""
    # Truncate password to 72 bytes for bcrypt
    password_bytes = password.encode('utf-8')[:72]
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

# User database file (in production, use a real database)
USERS_DB_FILE = Path(__file__).parent.parent / "users.json"


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def decode_access_token(token: str) -> Dict[str, Any]:
    """Decode and verify a JWT token."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )


class UserDatabase:
    """Simple JSON-based user database."""
    
    def __init__(self):
        self.db_file = USERS_DB_FILE
        self._ensure_db_exists()
    
    def _ensure_db_exists(self):
        """Create database file if it doesn't exist."""
        if not self.db_file.exists():
            # Create empty users database
            # Admin should create the first user via signup
            self._save_db({})
    
    def _load_db(self) -> Dict[str, Dict]:
        """Load users from JSON file."""
        try:
            with open(self.db_file, 'r') as f:
                return json.load(f)
        except Exception:
            return {}
    
    def _save_db(self, data: Dict[str, Dict]):
        """Save users to JSON file."""
        with open(self.db_file, 'w') as f:
            json.dump(data, f, indent=2)
    
    def get_user(self, email: str) -> Optional[UserInDB]:
        """Get user by email."""
        users = self._load_db()
        user_data = users.get(email)
        if user_data:
            return UserInDB(**user_data)
        return None
    
    def create_user(self, email: str, name: str, password: str, role: str = "user") -> UserInDB:
        """Create a new user."""
        users = self._load_db()
        
        if email in users:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        user_id = f"user_{len(users) + 1:03d}"
        user_data = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "role": role,
            "hashed_password": get_password_hash(password),
            "created_at": datetime.now().isoformat()
        }
        
        users[email] = user_data
        self._save_db(users)
        
        return UserInDB(**user_data)
    
    def authenticate_user(self, email: str, password: str) -> Optional[UserInDB]:
        """Authenticate a user."""
        user = self.get_user(email)
        if not user:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        return user


# Global user database instance
user_db = UserDatabase()
