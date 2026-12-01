import { useState } from 'react'
import { INITIAL_USER, INITIAL_VLOGS } from '../data/initialVlogs'
import { AppContext } from './appContext'

/**
 * Provides authentication, user profile, and vlog feed/CRUD state across pages.
 *
 * TODO(backend): Replace the local state + seed data below with API calls to
 * `import.meta.env.VITE_API_URL` (see `frontend/BACKEND_INTEGRATION.md`).
 */
export function AppProvider({ children }) {
  // TODO(backend): Hydrate `isLoggedIn` and `user` on mount via GET /api/auth/me
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(INITIAL_USER)
  // TODO(backend): Fetch `vlogs` on mount via GET /api/vlogs (start with [] instead of INITIAL_VLOGS)
  const [vlogs, setVlogs] = useState(INITIAL_VLOGS)

  // TODO(backend): Call POST /api/auth/login with { email, password }, store token/session, and set user
  const login = (email) => {
    setUser((prev) => ({
      ...prev,
      email: email || prev.email,
    }))
    setIsLoggedIn(true)
  }

  // TODO(backend): Call POST /api/auth/register with { fullName, telephone, email, password }
  const register = ({ fullName, telephone, email }) => {
    setUser((prev) => ({
      ...prev,
      username: fullName?.trim() || prev.username,
      telephone: telephone?.trim() || prev.telephone,
      email: email?.trim() || prev.email,
    }))
    setIsLoggedIn(true)
  }

  // TODO(backend): Call POST /api/auth/logout and clear auth token/cookie
  const logout = () => {
    setIsLoggedIn(false)
  }

  // TODO(backend): Call POST /api/auth/forgot-password with { email }
  const requestPasswordReset = () => {}

  // TODO(backend): Call PATCH /api/users/me (or multipart FormData if uploading avatarFile)
  const updateProfile = ({ username, avatarUrl }) => {
    setUser((prev) => ({
      ...prev,
      username: username?.trim() || prev.username,
      avatarUrl: avatarUrl !== undefined ? avatarUrl : prev.avatarUrl,
    }))
  }

  // TODO(backend): Call POST /api/vlogs/:id/like and sync returned like count/state
  const toggleLike = (vlogId) => {
    setVlogs((prev) =>
      prev.map((vlog) => {
        if (vlog.id !== vlogId) return vlog
        const nextLiked = !vlog.liked
        return {
          ...vlog,
          liked: nextLiked,
          likes: nextLiked ? vlog.likes + 1 : Math.max(0, vlog.likes - 1),
        }
      })
    )
  }

  // TODO(backend): Call POST /api/vlogs/:id/comments with { text } and append returned comment
  const addComment = (vlogId, text) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const authorName = isLoggedIn ? user.username : 'Guest'
    const newComment = {
      id: `c-${Date.now()}`,
      author: authorName,
      text: trimmed,
      createdAt: 'Just now',
    }
    setVlogs((prev) =>
      prev.map((vlog) =>
        vlog.id === vlogId
          ? { ...vlog, comments: [...vlog.comments, newComment] }
          : vlog
      )
    )
  }

  // TODO(backend): Call POST /api/vlogs with multipart FormData (videoFile, title, description, tags)
  const createVlog = ({ title, description, tags, videoUrl, thumbnail }) => {
    const parsedTags = Array.isArray(tags)
      ? tags
      : String(tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)

    const newVlog = {
      id: `vlog-${Date.now()}`,
      title: title.trim() || 'VLOG IT NOU',
      thumbnail: thumbnail || null,
      videoUrl: videoUrl || null,
      views: 1,
      likes: 0,
      liked: false,
      tags: parsedTags.length > 0 ? parsedTags : ['IT'],
      createdAt: 'Just now',
      description: description.trim() || 'Fără descriere.',
      author: user.username,
      isMine: true,
      comments: [],
    }
    setVlogs((prev) => [newVlog, ...prev])
    return newVlog
  }

  // TODO(backend): Call PATCH /api/vlogs/:id with { title, description, tags }
  const updateVlog = (vlogId, { title, description, tags }) => {
    const parsedTags = Array.isArray(tags)
      ? tags
      : String(tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)

    setVlogs((prev) =>
      prev.map((vlog) =>
        vlog.id === vlogId
          ? {
              ...vlog,
              title: title?.trim() || vlog.title,
              description: description?.trim() ?? vlog.description,
              tags: parsedTags,
            }
          : vlog
      )
    )
  }

  // TODO(backend): Call DELETE /api/vlogs/:id
  const deleteVlog = (vlogId) => {
    setVlogs((prev) => prev.filter((vlog) => vlog.id !== vlogId))
  }

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        user,
        vlogs,
        login,
        register,
        logout,
        requestPasswordReset,
        updateProfile,
        toggleLike,
        addComment,
        createVlog,
        updateVlog,
        deleteVlog,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
