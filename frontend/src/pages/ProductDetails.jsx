
import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useCart } from '../context/CartContext'
import '../App.css'
import Header from '../components/Header'

function ProductDetails() {
    const { id } = useParams()

    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [selectedColor, setSelectedColor] = useState(null)
    const [quantity, setQuantity] = useState(1)
    const [selectedImage, setSelectedImage] = useState(null)

    const { addToCart } = useCart()
    const navigate = useNavigate()

    useEffect(() => {
        fetch(`http://127.0.0.1:8000/api/products/${id}/`)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Product not found')
                }
                return response.json()
            })

            .then(data => {
                setProduct(data)
                setQuantity(data.stock > 0 ? 1 : 0)
                setSelectedImage(data.image || null)
            })
            .catch(error => console.error(error))
            .finally(() => setLoading(false))
    }, [id])

    if (loading) return <p>Loading product...</p>
    if (!product) return <p>Product not found.</p>

    const getImageUrl = (image) => {
        if (!image) return 'https://placehold.co/400x300?text=No+Image'

        return image.startsWith('http')
            ? image
            : `http://127.0.0.1:8000${image}`
    }

    const imageUrl = getImageUrl(selectedImage || product.image)
    return (
        <div className="store">
           <Header />

            <section className="product-details">
                <div className="product-gallery">

                    {/* Main product image */}
                    <div className="product-details-image">
                        <img src={imageUrl} alt={product.name} />
                    </div>

                    {/* Additional images */}
                    {product.images && product.images.length > 0 && (
                        <div className="product-thumbnails">
                            {product.images.map(image => (
                                <button
                                    key={image.id}
                                    className={`thumbnail ${selectedImage === image.image ? 'active' : ''
                                        }`}
                                    onClick={() => setSelectedImage(image.image)}
                                >
                                    <img
                                        src={getImageUrl(image.image)}
                                        alt={product.name}
                                    />
                                </button>
                            ))}
                        </div>
                    )}

                </div>

                <div className="product-details-info">

                    <h1>{product.name}</h1>

                    {/* Rating */}
                    <div className="product-rating">
                        <span className="stars">
                            {'★'.repeat(Math.floor(Number(product.rating)))}
                            {Number(product.rating) % 1 >= 0.5 ? '⯨' : ''}
                            {'☆'.repeat(5 - Math.ceil(Number(product.rating)))}
                        </span>

                        <span>
                            {product.rating}/5 ({product.review_count} reviews)
                        </span>
                    </div>

                    <h2>{product.price} MRU</h2>

                    <p>{product.description}</p>

                    {/* Colors */}
                    <div className="product-colors">
                        <h3>Available Colors</h3>

                        <div className="color-options">
                            {product.colors.map(color => (
                                <button
                                    key={color.id}
                                    className={`color-option ${selectedColor === color.id ? 'selected' : ''
                                        }`}
                                    style={{ backgroundColor: color.hex_code }}
                                    title={color.name}
                                    onClick={() => setSelectedColor(color.id)}
                                />
                            ))}
                        </div>

                        <p className="selected-color-name">
                            {selectedColor !== null
                                ? product.colors.find(color => color.id === selectedColor)?.name
                                : 'Select a color'}
                        </p>
                    </div>

                    <div className="product-stock">
                        <span className="stock-label">Availability:</span>
                        <span className={product.stock > 0 ? 'in-stock' : 'out-of-stock'}>
                            {product.stock > 0
                                ? `${product.stock} items available`
                                : 'Out of stock'}
                        </span>
                    </div>

                    <div className="purchase-actions">

                        <div className="quantity-selector">
                            <button
                                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                disabled={quantity <= 1}
                            >
                                −
                            </button>

                            <span>{quantity}</span>

                            <button
                                onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                                disabled={quantity >= product.stock}
                            >
                                +
                            </button>
                        </div>

                        <button
                            className="add-cart-btn"
                            disabled={product.stock === 0}
onClick={() => {
    console.log("Product added:", product.name)
    console.log("Product ID:", product.id)

    addToCart(product, quantity, selectedColor)
    navigate('/cart')
}}
                        >
                            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </button>

                    </div>

                </div>
            </section>
        </div>
    )
}

export default ProductDetails
