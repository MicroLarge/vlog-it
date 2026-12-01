import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import iconLock from '../assets/icon-lock.svg'
import iconMail from '../assets/icon-mail.svg'
import { AuthCard } from '../components/AuthCard'
import { BackgroundArt } from '../components/BackgroundArt'
import { useApp } from '../context/appContext'

/**
 * Sign-in page matching Figma 15:29 ("Bine ai revenit influencer IT!").
 */
export function LoginPage() {
  const { login } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    login(email)
    navigate('/')
  }

  return (
    <main className="auth-page">
      <BackgroundArt variant="page" />

      <AuthCard
        title="Bine ai revenit influencer IT!"
        footer={
          <>
            <Link to="/forgot-password" className="auth-link-underline">
              Forgot password
            </Link>
            <p style={{ margin: 0 }}>
              No account? Press here to{' '}
              <Link to="/register" className="auth-link-accent">
                sign up
              </Link>
              .
            </p>
          </>
        }
      >
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <img src={iconMail} alt="" className="auth-field-icon" aria-hidden="true" />
            <input
              type="email"
              placeholder="E-mail"
              aria-label="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <img src={iconLock} alt="" className="auth-field-icon" aria-hidden="true" />
            <input
              type="password"
              placeholder="Password"
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            Log in
          </button>
        </form>
      </AuthCard>
    </main>
  )
}
