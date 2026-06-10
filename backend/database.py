import os
import sys
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# If packaged with PyInstaller, use user's AppData directory for writing files
if getattr(sys, 'frozen', False):
    app_data = os.environ.get('APPDATA', os.path.expanduser('~'))
    db_dir = os.path.join(app_data, "MetriCut")
    os.makedirs(db_dir, exist_ok=True)
    DATABASE_URL = f"sqlite:///{os.path.join(db_dir, 'metricut.db')}"
else:
    DATABASE_URL = "sqlite:///./metricut.db"

# connect_args={"check_same_thread": False} is needed only for SQLite
engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Hecho por: Nicolás Cabello Alonso
