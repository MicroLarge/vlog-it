import { useEffect, useState } from 'react'
import iconClose from '../assets/icon-close.svg'
import iconPlay from '../assets/icon-play.png'
import '../css/Modals.css'

function ManageVlogDialog({ vlog, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(vlog.title || '')
  const [description, setDescription] = useState(vlog.description || '')
  const [tags, setTags] = useState(
    vlog.tags && vlog.tags.length > 0 ? vlog.tags.join(', ') : 'NONE'
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleSave = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const cleanTags = tags === 'NONE' ? '' : tags
      await onSave(vlog.id, { title, description, tags: cleanTags })
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to save changes')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setError('')
    setSubmitting(true)
    try {
      await onDelete(vlog.id)
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to delete vlog')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="modal-card vlog-form-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Gestionează ${vlog.title}`}
      >
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Închide"
          onClick={onClose}
        >
          <img src={iconClose} alt="" />
        </button>

        <form onSubmit={handleSave}>
          <div className="vlog-form-grid">
            <div className="vlog-upload-box vlog-upload-box--compact">
              {vlog.thumbnail && (
                <img
                  src={vlog.thumbnail}
                  alt={vlog.title}
                  className="vlog-upload-preview-img"
                />
              )}
              <img
                src={iconPlay}
                alt=""
                aria-hidden="true"
                style={{ width: 50, height: 50, position: 'relative', zIndex: 2 }}
              />
            </div>

            <div className="vlog-form-fields">
              <div className="vlog-form-row">
                <label htmlFor="manage-vlog-name">Video name:</label>
                <input
                  id="manage-vlog-name"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="vlog-form-row">
                <label htmlFor="manage-vlog-desc">Description:</label>
                <input
                  id="manage-vlog-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="vlog-form-row">
                <label htmlFor="manage-vlog-tags">Tags:</label>
                <input
                  id="manage-vlog-tags"
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <div className="vlog-form-actions">
            <button type="submit" className="vlog-form-secondary" disabled={submitting}>
              Save changes
            </button>
            <button
              type="button"
              className="vlog-form-cta"
              onClick={handleDelete}
              disabled={submitting}
            >
              Delete video
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/**
 * 3-dot video management popup matching Figma 11023:396 ("popup cand se apasa 3 puncte").
 */
export function ManageVlogModal({ vlog, onClose, onSave, onDelete }) {
  if (!vlog) return null
  return (
    <ManageVlogDialog
      key={vlog.id}
      vlog={vlog}
      onClose={onClose}
      onSave={onSave}
      onDelete={onDelete}
    />
  )
}
