import React, { useState, useEffect } from "react";
import axios from "axios";
import "./ProductManager.css";

const API_URL = "http://127.0.0.1:8000";

const ProductManager = () => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    description: "",
    price: "",
    quantity: "",
    discount: "", // added discount field
  });
  const [editIndex, setEditIndex] = useState(null);

  // Fetch Products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/products/`);
      setProducts(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle Form Change
  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  // Add / Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { id, name, description, price, quantity, discount } = formData;

    if (!id || !name || !description || !price || !quantity || !discount) {
      alert("Please fill all fields!");
      return;
    }

    try {
      if (editIndex !== null) {
        await axios.put(`${API_URL}/product/${id}`, formData);
        setEditIndex(null);
      } else {
        await axios.post(`${API_URL}/product`, formData);
      }

      setFormData({ id: "", name: "", description: "", price: "", quantity: "", discount: "" });
      fetchProducts();
    } catch (err) {
      console.log(err);
    }
  };

  // Edit Product
  const handleEdit = (index) => {
    const p = products[index];
    setFormData({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      quantity: p.quantity,
      discount: p.discount || "", // set discount if exists
    });
    setEditIndex(index);
  };

  // Delete Product
  const handleDelete = async (index) => {
    const id = products[index].id;
    try {
      await axios.delete(`${API_URL}/product/${id}`);
      fetchProducts();
      if (editIndex === index) setEditIndex(null);
    } catch (err) {
      console.log(err);
    }
  };

  // Cancel Edit
  const handleCancel = () => {
    setFormData({ id: "", name: "", description: "", price: "", quantity: "", discount: "" });
    setEditIndex(null);
  };

  return (
    <div className="container">
      {/* LEFT FORM */}
      <div className="product-container">
        <h2>{editIndex !== null ? "Update Product" : "Add Product"}</h2>
        <form onSubmit={handleSubmit}>
          <input
            id="id"
            type="text"
            placeholder="ID"
            value={formData.id}
            onChange={handleChange}
            required
            disabled={editIndex !== null}
          />
          <input
            id="name"
            type="text"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            id="description"
            type="text"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            required
          />
          <input
            id="price"
            type="number"
            placeholder="Price"
            value={formData.price}
            onChange={handleChange}
            required
          />
          <input
            id="quantity"
            type="number"
            placeholder="Quantity"
            value={formData.quantity}
            onChange={handleChange}
            required
          />
          <input
            id="discount"
            type="number"
            placeholder="Discount (%)"
            value={formData.discount}
            onChange={handleChange}
            required
          />

          <div className="btn-container">
            <button className="add-btn" type="submit">
              {editIndex !== null ? "Update" : "Add"}
            </button>
            <button className="cancel-btn" type="button" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* RIGHT TABLE */}
      <div className="right-area">
        <h2>Products</h2>
        <table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Name</th>
      <th>Description</th>
      <th>Original Price</th>
      <th>Quantity</th>
      <th>Discount (%)</th>
      <th>After Discount</th>
      <th>Actions</th>
    </tr>
  </thead>

  <tbody>
    {products.map((p, index) => {
      const discountValue = p.discount || 0; // Discount % (default 0)
      const finalPrice = p.price - (p.price * discountValue / 100); // After discount

      return (
        <tr key={p.id}>
          <td>{p.id}</td>
          <td>{p.name}</td>
          <td>{p.description}</td>
          <td>{p.price.toFixed(2)}</td> {/* Original Price */}
          <td>{p.quantity}</td>
          <td>{discountValue}%</td> {/* Discount % */}
          <td>{finalPrice.toFixed(2)}</td> {/* Price after discount */}
          <td>
            <div style={{ display: "flex", gap: "6px" }}>
              <button className="action-btn update-btn" onClick={() => handleEdit(index)}>Update</button>
              <button className="action-btn delete-btn" onClick={() => handleDelete(index)}>Delete</button>
            </div>
          </td>
        </tr>
      );
    })}
  </tbody>
</table>


      </div>
    </div>
  );
};

export default ProductManager;
