
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import '../App.css'
import Header from '../components/Header'

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    cartTotal
  } = useCart()

  const [promoCode, setPromoCode] = useState('')

  const getImageUrl = (image) => {
    if (!image) return 'https://placehold.co/200x200?text=No+Image'

    return image.startsWith('http')
      ? image
      : `http://127.0.0.1:8000${image}`
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">

        <h1>Shopping Cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/">Continue Shopping</Link>
      </div>
    )
  }

  return (
    <>
      <Header />

      <div className="cart-page">

        <div className="cart-layout">

          {/* Left: Shopping Cart */}
          <section className="cart-products">

            <div className="cart-heading">
              <h1>Shopping Cart</h1>
              <p>{cartItems.length} items in your cart</p>
            </div>

            <div className="cart-items">

              {cartItems.map(item => (
                <div className="cart-item" key={`${item.id}-${item.color || ''}`}>

                  <div className="cart-item-image">
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                    />
                  </div>

                  <div className="cart-item-info">

                    <h3>{item.name}</h3>

                    {item.color && (
                      <p className="cart-item-color">
                        {item.color}
                      </p>
                    )}

                    <div className="cart-quantity">

                      <button
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.color,
                            Math.max(1, item.quantity - 1)
                          )
                        }
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.color,
                            Math.min(item.stock, item.quantity + 1)
                          )
                        }
                        disabled={item.quantity >= item.stock}
                      >
                        +
                      </button>

                    </div>

                  </div>

                  <div className="cart-item-actions">

                    <button
                      className="remove-btn"
                      onClick={() => removeFromCart(item.id, item.color)}
                      title="Remove product"
                    >
                      <span>🗑</span>
                    </button>

                    <div className="cart-item-price">
                      {(Number(item.price) * item.quantity).toFixed(2)} MRU
                    </div>

                  </div>

                </div>
              ))}

            </div>

            <Link to="/" className="continue-shopping">
              ← Continue Shopping
            </Link>

          </section>

          {/* Right: Order Summary */}
          <aside className="cart-summary">

            <h2>Order Summary</h2>
            <p className="summary-subtitle">
              Review your order details and shipping information
            </p>

            <div className="shipping-section">
              <label>Shipping Method</label>

              <div className="shipping-option">
                <div>
                  <strong>Standard Shipping</strong>
                  <span>3-5 days</span>
                  <strong>0 MRU</strong>
                </div>
              </div>
            </div>

            <div className="promo-section">
              <label htmlFor="promo-code">Promo Code</label>

              <div className="promo-input">
                <input
                  id="promo-code"
                  type="text"
                  placeholder="Enter promo code"
                  value={promoCode}
                  onChange={e => setPromoCode(e.target.value)}
                />

                <button
                  type="button"
                  onClick={() => alert('Promo codes will be available soon.')}
                >
                  Apply
                </button>
              </div>
            </div>

            <div className="summary-prices">

              <div>
                <span>Subtotal</span>
                <span>{cartTotal.toFixed(2)} MRU</span>
              </div>

              <div>
                <span>Shipping</span>
                <span>0 MRU</span>
              </div>

              <div className="summary-total">
                <strong>Total</strong>
                <strong>{cartTotal.toFixed(2)} MRU</strong>
              </div>

            </div>

            <div className="summary-benefits">
              <p>♧ Free returns within 30 days</p>
              <p>♢ Secure payment</p>
              <p>♧ Fast delivery</p>
            </div>

            <Link
              to="/checkout"
              className="checkout-btn"
            >
              ▤ Proceed to Checkout
            </Link>

          </aside>

        </div>

      </div>
    </>
  )
}

export default Cart
