# app/models.py
from pydantic import BaseModel

class Product(BaseModel): #data vaidation for fastapi
    id: int
    name: str
    description: str
    price: float
    quantity: int
    discount: int = 0

    class Config:
        orm_mode = True
    
