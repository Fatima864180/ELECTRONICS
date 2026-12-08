
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Header from '../components/Header'
import '../App.css'

function Checkout() {
  const { cartItems, cartTotal } = useCart()

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Get product image URL
  const getImageUrl = (image) => {
    if (!image) {
      return 'https://placehold.co/100x100?text=Product'
    }

    return image.startsWith('http')
      ? image
      : `http://127.0.0.1:8000${image}`
  }

  // Create order and redirect to Stripe
  const handleSubmit = async (e) => {
    e.preventDefault()

    console.log('CHECKOUT BUTTON CLICKED')

    if (isSubmitting) return

    setIsSubmitting(true)
    setError('')

    const orderData = {
      customer_name: customerName,
      customer_phone: customerPhone,
      delivery_address: deliveryAddress,
      items: cartItems.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
        selected_color: item.color || ''
      }))
    }

    try {
      // STEP 1: Create order in Django
      console.log('Creating order...')

      const orderResponse = await fetch(
        'http://127.0.0.1:8000/api/orders/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderData)
        }
      )

      const order = await orderResponse.json()

      if (!orderResponse.ok) {
        throw new Error(JSON.stringify(order))
      }

      console.log('Order created:', order)

      // STEP 2: Create Stripe Checkout Session
      console.log('Creating Stripe session...')

      const paymentResponse = await fetch(
        `http://127.0.0.1:8000/api/orders/${order.id}/stripe-checkout/`,
        {
          method: 'POST'
        }
      )

      const paymentData = await paymentResponse.json()

      if (!paymentResponse.ok) {
        throw new Error(
          paymentData.error || JSON.stringify(paymentData)
        )
      }

      console.log('Stripe session created:', paymentData)

      // STEP 3: Redirect to Stripe
      if (!paymentData.checkout_url) {
        throw new Error('Stripe Checkout URL is missing.')
      }

      window.location.assign(paymentData.checkout_url)

    } catch (err) {
      console.error('Checkout error:', err)
      setError(err.message || 'Something went wrong.')
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Header />

      <div className="checkout-page">

        <div className="checkout-header">
          <h1>Checkout</h1>
          <p>Complete your order securely</p>
        </div>

        {error && (
          <div className="checkout-error">
            {error}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="checkout-empty">
            <h2>Your cart is empty</h2>
            <Link to="/">Continue Shopping</Link>
          </div>
        ) : (

          <div className="checkout-container">

            {/* Customer Information */}
            <section className="checkout-form-section">

              <div className="checkout-section-title">
                <span>01</span>
                <h2>Customer Information</h2>
              </div>

              <form
                id="checkout-form"
                className="checkout-form"
                onSubmit={handleSubmit}
              >

                <div className="checkout-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    placeholder="Enter your phone number"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label>Delivery Address</label>
                  <textarea
                    placeholder="Enter your complete delivery address"
                    value={deliveryAddress}
                    onChange={e => setDeliveryAddress(e.target.value)}
                    required
                    rows="4"
                  />
                </div>

                <div className="checkout-note">
                  Your information will be used to process and deliver your order.
                </div>

              </form>

            </section>

            {/* Order Summary */}
            <aside className="checkout-summary">

              <div className="checkout-summary-header">
                <h2>Order Summary</h2>
                <span>{cartItems.length} items</span>
              </div>

              <div className="checkout-products">

                {cartItems.map(item => (
                  <div
                    className="checkout-product"
                    key={`${item.id}-${item.color || ''}`}
                  >
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                    />

                    <div className="checkout-product-info">
                      <h3>{item.name}</h3>

                      {item.color && (
                        <p>Color: {item.color}</p>
                      )}

                      <p>Qty: {item.quantity}</p>
                    </div>

                    <strong>
                      {(Number(item.price) * item.quantity).toFixed(2)} MRU
                    </strong>
                  </div>
                ))}

              </div>

              {/* Total */}
              <div className="checkout-total">

                <div>
                  <span>Subtotal</span>
                  <span>{cartTotal.toFixed(2)} MRU</span>
                </div>

                <div>
                  <span>Shipping</span>
                  <span>Free</span>
                </div>

                <div className="checkout-grand-total">
                  <strong>Total</strong>
                  <strong>{cartTotal.toFixed(2)} MRU</strong>
                </div>

              </div>

              {/* Payment Button */}
              <button
                type="submit"
                form="checkout-form"
                className="checkout-submit-btn"
                disabled={isSubmitting || cartItems.length === 0}
              >
                {isSubmitting ? 'Redirecting to Stripe...' : 'Continue to Payment'}
                <span>→</span>
              </button>

              <p className="checkout-secure">
                <span>🔒</span> Secure checkout
              </p>

            </aside>

          </div>
        )}

      </div>
    </>
  )
}

export default Checkout
