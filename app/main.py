from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from app.models import Product
from app.database import SessionLocal
from app import database_model

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  
    allow_methods=["*"],
    
)

database_model.Base.metadata.create_all(bind=SessionLocal().get_bind())


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


products = [
    Product(id=1, name="Laptop", description="A high-performance laptop", price=999.99, quantity=10),
    Product(id=2, name="Smartphone", description="A latest model smartphone", price=699.99, quantity=25),
]

def init_db():
    db = SessionLocal()
    count = db.query(database_model.Product).count()
    if count == 0:
        for product in products:
            db.add(database_model.Product(**product.model_dump()))
        db.commit()

init_db()

#  Routes 
@app.get("/products/")
def get_all_products(db: Session = Depends(get_db)):
    return db.query(database_model.Product).all()
#find product by id
@app.get("/product/{id}")
def get_product_by_id(id: int, db: Session = Depends(get_db)):
    db_product = db.query(database_model.Product).filter(database_model.Product.id == id).first()
    if db_product:
        return db_product
    return {"message": "Product not found"}
# Add Product
@app.post("/product")
def add_product(product: Product, db: Session = Depends(get_db)):
    db.add(database_model.Product(**product.model_dump()))
    db.commit()
    db.refresh(product)
    
    discount_amount = product.price * (product.discount / 100)
    final_price = product.price - discount_amount
    
    return {
        **product.model_dump(),
        "discount_amount": discount_amount,
        "final_price": final_price
    }

# Update Product
@app.put("/product/{id}")
def update_product(id: int, product: Product, db: Session = Depends(get_db)):
    db_product = db.query(database_model.Product).filter(database_model.Product.id == id).first()
    if db_product:
        db_product.name = product.name
        db_product.description = product.description
        db_product.price = product.price
        db_product.quantity = product.quantity
        db_product.discount = product.discount  # discount update add kiya
        db.commit()
        db.refresh(db_product)
        
        discount_amount = db_product.price * (db_product.discount / 100)
        final_price = db_product.price - discount_amount
        
        return {
            **db_product.__dict__,
            "discount_amount": discount_amount,
            "final_price": final_price
        }
    return {"message": "Product not found"}

# Delete Product
@app.delete("/product/{id}")
def delete_product(id: int, db: Session = Depends(get_db)):
    db_product = db.query(database_model.Product).filter(database_model.Product.id == id).first()
    if db_product:
        db.delete(db_product)
        db.commit()
        return {"message": "Product deleted"}
    return {"message": "Product not found"}
