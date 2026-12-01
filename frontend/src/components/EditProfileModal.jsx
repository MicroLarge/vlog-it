import { useEffect, useRef, useState } from 'react'
import iconClose from '../assets/icon-close.svg'
import iconUpload from '../assets/icon-upload.svg'
import '../css/Modals.css'

function EditProfileDialog({ user, onClose, onSave }) {
  const [username, setUsername] = useState(user?.username || '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null)
  const fileRef = useRef(null)

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setAvatarUrl(URL.createObjectURL(file))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSave({ username, avatarUrl })
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="modal-card edit-profile-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-heading"
      >
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Închide"
          onClick={onClose}
        >
          <img src={iconClose} alt="" />
        </button>

        <h2 id="edit-profile-heading" className="edit-profile-title">
          Edit Profile
        </h2>

        <form onSubmit={handleSubmit} className="vlog-form-fields">
          <div className="vlog-form-row">
            <label htmlFor="edit-profile-username">Username:</label>
            <input
              id="edit-profile-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="vlog-form-actions">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleAvatarChange}
            />
            <button
              type="button"
              className="vlog-upload-btn"
              onClick={() => fileRef.current?.click()}
            >
              <img src={iconUpload} alt="" aria-hidden="true" />
              <span>Change avatar</span>
            </button>
          </div>

          <div className="vlog-form-actions">
            <button type="submit" className="vlog-form-cta">
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/**
 * Profile editor modal for updating username and avatar preview.
 *
 * TODO(backend): Send avatarFile via FormData to PATCH /api/users/me.
 */
export function EditProfileModal({ isOpen, user, onClose, onSave }) {
  if (!isOpen) return null
  return (
    <EditProfileDialog
      key={user?.username || 'profile'}
      user={user}
      onClose={onClose}
      onSave={onSave}
    />
  )
}
