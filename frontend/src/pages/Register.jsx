
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Register.css'

function Register() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    })

    const [error, setError] = useState('')

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            const response = await fetch(
                'http://127.0.0.1:8000/api/accounts/register/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(JSON.stringify(data))
            }

            alert('Account created successfully!')
            navigate('/login')

        } catch (err) {
            setError(err.message)
        }
    }

   return (
    <div className="register-page">
        <div className="register-container">
            <h2>Create Account</h2>

            <p className="register-subtitle">
                Join ELECTRONICS and start shopping.
            </p>

            <form className="register-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="username"
                    placeholder="Username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password (minimum 8 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />

                <button type="submit">CREATE ACCOUNT</button>
            </form>

            {error && <p className="error">{error}</p>}

            <p className="register-footer">
                Already have an account? <Link to="/login">Login</Link>
            </p>
        </div>
    </div>
)
}

export default Register
