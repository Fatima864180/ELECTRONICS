
import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'

function ProtectedAdminRoute({ children }) {
    const [authorized, setAuthorized] = useState(null)

    useEffect(() => {
        const token = localStorage.getItem('access_token')

        if (!token) {
            setAuthorized(false)
            return
        }

        fetch('http://127.0.0.1:8000/api/accounts/me/', {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Unauthorized')
                }
                return response.json()
            })
            .then(user => {
                setAuthorized(user.is_staff === true)
            })
            .catch(() => {
                setAuthorized(false)
            })
    }, [])

    if (authorized === null) {
        return <p>Checking authorization...</p>
    }

    if (!authorized) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default ProtectedAdminRoute
