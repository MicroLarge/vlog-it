import { useEffect, useRef, useState } from 'react'
import iconClose from '../assets/icon-close.svg'
import iconUpload from '../assets/icon-upload.svg'
import '../css/Modals.css'

/**
 * Create-vlog modal matching Figma 11023:2 ("mod adaugare vlog").
 */
export function CreateVlogModal({ isOpen, onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [fileName, setFileName] = useState('')
  const [videoFile, setVideoFile] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setVideoFile(file)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!videoFile) {
      setError('Please select a video file.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await onCreate({
        title,
        description,
        tags,
        videoFile,
      })
      setTitle('')
      setDescription('')
      setTags('')
      setFileName('')
      setVideoFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to create vlog')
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
        aria-label="Create new vlog"
      >
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Închide"
          onClick={onClose}
        >
          <img src={iconClose} alt="" />
        </button>

        <form onSubmit={handleSubmit}>
          <div className="vlog-form-grid">
            <div className="vlog-upload-box">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                hidden
                onChange={handleFileChange}
              />
              <button
                type="button"
                className="vlog-upload-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <img src={iconUpload} alt="" aria-hidden="true" />
                <span>Upload video</span>
              </button>
              {fileName && <p className="vlog-upload-filename">{fileName}</p>}
            </div>

            <div className="vlog-form-fields">
              <div className="vlog-form-row">
                <label htmlFor="create-vlog-name">Video name:</label>
                <input
                  id="create-vlog-name"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="vlog-form-row">
                <label htmlFor="create-vlog-desc">Description:</label>
                <input
                  id="create-vlog-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="vlog-form-row">
                <label htmlFor="create-vlog-tags">Tags:</label>
                <input
                  id="create-vlog-tags"
                  type="text"
                  placeholder="IT, Workshop"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}
              <div className="vlog-form-actions">
                <button type="submit" className="vlog-form-cta" disabled={submitting}>
                  Post vlog
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
