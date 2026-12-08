import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'
import heroImg from '../assets/image3.png'
import Header from '../components/Header'

function App() {
    const [cartCount, setCartCount] = useState(0)

    // Liste des produits récupérés depuis Django
    const [products, setProducts] = useState([])
    // Liste des categories récupérés depuis Django
    const [categories, setCategories] = useState([])
    const [selectedCategory, setSelectedCategory] = useState(null)
    // État du chargement
    const [loading, setLoading] = useState(true)

    // Récupérer les produits depuis l'API Django
    useEffect(() => {
        // Récupérer les produits
        fetch('http://127.0.0.1:8000/api/products/')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Erreur produits')
                }
                return response.json()
            })
            .then(data => setProducts(data))
            .catch(error => console.error('Erreur API:', error))
            .finally(() => setLoading(false))

        // Récupérer les catégories
        fetch('http://127.0.0.1:8000/api/categories/')
            .then(response => response.json())
            .then(data => setCategories(data))
            .catch(error => console.error('Erreur catégories:', error))

    }, [])

    const filteredProducts = selectedCategory === null
        ? products
        : products.filter(
            product => product.category === selectedCategory
        )
    return (
        <div className="store">

            {/* Header */}
<Header />
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <h1>Latest<br />Smartphones</h1>
                    <p>Discover the new models</p>
                    <button>Shop Now</button>
                </div>

                <div className="hero-image">
                    <img src={heroImg} alt="Latest Smartphone" />
                </div>
            </section>

            <section className="categories">
                <h2>Categories</h2>

                <div className="category-list">

                    <button
                        className={`category-btn ${selectedCategory === null ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(null)}
                    >
                        All
                    </button>

                    {categories.map(category => (
                        <button
                            className={`category-btn ${selectedCategory === category.id ? 'active' : ''
                                }`}
                            key={category.id}
                            onClick={() => setSelectedCategory(category.id)}
                        >
                            {category.name}
                        </button>
                    ))}

                </div>
            </section>


            {/* Products Section */}
            <section className="featured">
                <h2>Products</h2>

                {loading ? (
                    <p>Loading products...</p>
                ) : products.length === 0 ? (
                    <p>No products available.</p>
                ) : (
                    <div className="products">
                        {filteredProducts.map(product => (
                            <div className="product-card" key={product.id}>

                                <Link
                                    to={`/product/${product.id}`}
                                    className="product-link"
                                >
                                    <img
                                        src={
                                            product.image
                                                ? product.image.startsWith('http')
                                                    ? product.image
                                                    : `http://127.0.0.1:8000${product.image}`
                                                : 'https://placehold.co/400x300?text=No+Image'
                                        }
                                        alt={product.name}
                                    />

                                    <h3>{product.name}</h3>
                                </Link>

                                <p>{product.price} MRU</p>

                                <Link
                                    to={`/product/${product.id}`}
                                    className="add-cart-btn"
                                >
                                    Add to Cart
                                </Link>

                            </div>
                        ))}
                    </div>
                )}
            </section>

        </div>
    )
}

export default App
