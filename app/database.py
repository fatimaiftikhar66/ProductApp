from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


DATABASE_URL = "postgresql://postgres:1234@localhost:5433/Test"

# Create engine(use for connection)
engine = create_engine(DATABASE_URL)

# Create session 
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


