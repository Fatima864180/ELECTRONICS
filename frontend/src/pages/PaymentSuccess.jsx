
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Header from '../components/Header'
function PaymentSuccess() {
  const [searchParams] = useSearchParams()
  const { clearCart } = useCart()

  const [message, setMessage] = useState(
    'Vérification de votre paiement...'
  )
  const [isVerified, setIsVerified] = useState(false)

  useEffect(() => {
    let cancelled = false

    const verifyOrder = async () => {
      const orderId = searchParams.get('order_id')

      if (!orderId) {
        setMessage('Numéro de commande introuvable.')
        return
      }

      try {
        // Vérifier la commande pendant 30 secondes maximum
        for (let attempt = 0; attempt < 15; attempt++) {
          const response = await fetch(
            `http://127.0.0.1:8000/api/orders/${orderId}/`
          )

          if (!response.ok) {
            throw new Error('Impossible de vérifier la commande.')
          }

          const order = await response.json()

          if (cancelled) return

          if (order.status === 'completed') {
            clearCart()
            setIsVerified(true)
            setMessage('Votre paiement a été confirmé avec succès !')
            return
          }

          await new Promise(resolve => setTimeout(resolve, 2000))

          if (cancelled) return
        }

        setMessage(
          'Le paiement est encore en cours de vérification. Veuillez actualiser cette page dans quelques instants.'
        )
      } catch (error) {
        console.error(error)
        if (!cancelled) {
          setMessage('Impossible de vérifier le paiement.')
        }
      }
    }

    verifyOrder()

    return () => {
      cancelled = true
    }
  }, [searchParams, clearCart])

  return (
  <div className="payment-success-page">
    <Header />
    <div className="success-container">
      <div className="success-icon">
        {isVerified ? '✓' : '…'}
      </div>

      <h1>
        {isVerified ? 'Payment Successful!' : 'Payment Verification'}
      </h1>

      <p className="success-description">{message}</p>

      {isVerified && (
        <>
          <div className="success-order">
            <span>Order Number</span>
            <strong>#{searchParams.get('order_id')}</strong>

            <div className="success-status">
              <span>Order Status</span>
              <strong>Completed ✓</strong>
            </div>
          </div>

          <Link to="/" className="success-button">
            Continue Shopping
          </Link>
        </>
      )}
    </div>
  </div>
)
}

export default PaymentSuccess
