import { useState } from 'react'
import { Link } from 'react-router-dom'
import iconMail from '../assets/icon-mail.svg'
import { AuthCard } from '../components/AuthCard'
import { BackgroundArt } from '../components/BackgroundArt'
import { useApp } from '../context/appContext'

/**
 * Forgot password page matching Figma 11016:699.
 */
export function ForgotPasswordPage() {
  const { requestPasswordReset } = useApp()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    requestPasswordReset(email)
    setSent(true)
  }

  return (
    <main className="auth-page">
      <BackgroundArt variant="page" />

      <AuthCard
        title="Forgot password"
        footer={
          <Link to="/login" className="auth-link-underline">
            Back to Login
          </Link>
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

          {sent && (
            <p className="auth-success">
              Dacă există un cont asociat adresei {email}, vei primi instrucțiunile de resetare.
            </p>
          )}

          <button type="submit" className="auth-submit-btn">
            Send
          </button>
        </form>
      </AuthCard>
    </main>
  )
}
