import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api/client'
import { AppContext } from './appContext'

/**
 * Provides authentication, user profile, and vlog feed/CRUD state across pages.
 */
export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [vlogs, setVlogs] = useState([])
  const [loading, setLoading] = useState(true)

  const isLoggedIn = Boolean(user)

  const refreshVlogs = useCallback(async () => {
    const data = await apiRequest('/api/vlogs')
    const list = Array.isArray(data) ? data : data?.vlogs || []
    setVlogs(list)
    return list
  }, [])

  useEffect(() => {
    let cancelled = false

    async function hydrate() {
      try {
        const token = localStorage.getItem('token')
        if (token) {
          try {
            const meData = await apiRequest('/api/auth/me')
            if (!cancelled) {
              setUser(meData.user)
            }
          } catch (err) {
            if (err?.status === 401) {
              localStorage.removeItem('token')
              if (!cancelled) {
                setUser(null)
              }
            }
          }
        }

        const maxAttempts = 3
        for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
          if (cancelled) break
          try {
            const data = await apiRequest('/api/vlogs')
            if (!cancelled) {
              setVlogs(Array.isArray(data) ? data : data?.vlogs || [])
            }
            break
          } catch (err) {
            if (attempt === maxAttempts - 1) {
              console.error(err)
            } else {
              await new Promise((resolve) => setTimeout(resolve, 1500))
            }
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    hydrate()
    return () => {
      cancelled = true
    }
  }, [])

  const login = async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem('token', data.token)
    setUser(data.user)
    await refreshVlogs().catch(() => {})
    return data.user
  }

  const register = async ({ fullName, telephone, email, password }) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, telephone, email, password }),
    })
    localStorage.setItem('token', data.token)
    setUser(data.user)
    await refreshVlogs().catch(() => {})
    return data.user
  }

  const logout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {})
    localStorage.removeItem('token')
    setUser(null)
    await refreshVlogs().catch(() => {})
  }

  const requestPasswordReset = (email) => {
    return apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  }

  const updateProfile = async ({ username, avatarFile }) => {
    const formData = new FormData()
    if (username !== undefined) {
      formData.append('username', username)
    }
    if (avatarFile) {
      formData.append('avatar', avatarFile)
    }
    const data = await apiRequest('/api/users/me', {
      method: 'PATCH',
      body: formData,
    })
    setUser(data.user)
    await refreshVlogs().catch(() => {})
    return data.user
  }

  const incrementViews = async (vlogId) => {
    try {
      const data = await apiRequest(`/api/vlogs/${vlogId}/view`, {
        method: 'POST',
      })
      setVlogs((prev) =>
        prev.map((vlog) =>
          vlog.id === vlogId ? { ...vlog, views: data.views } : vlog
        )
      )
    } catch (err) {
      console.error(err)
    }
  }

  const toggleLike = async (vlogId) => {
    if (!user) return
    try {
      const data = await apiRequest(`/api/vlogs/${vlogId}/like`, {
        method: 'POST',
      })
      setVlogs((prev) =>
        prev.map((vlog) =>
          vlog.id === vlogId
            ? { ...vlog, likes: data.likes, liked: data.liked }
            : vlog
        )
      )
    } catch (err) {
      console.error(err)
    }
  }

  const addComment = async (vlogId, text) => {
    const trimmed = text.trim()
    if (!trimmed) return null
    const created = await apiRequest(`/api/vlogs/${vlogId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text: trimmed }),
    })
    setVlogs((prev) =>
      prev.map((vlog) =>
        vlog.id === vlogId
          ? { ...vlog, comments: [...(vlog.comments || []), created] }
          : vlog
      )
    )
    return created
  }

  const deleteComment = async (vlogId, commentId) => {
    await apiRequest(`/api/vlogs/${vlogId}/comments/${commentId}`, {
      method: 'DELETE',
    })
    setVlogs((prev) =>
      prev.map((vlog) =>
        vlog.id === vlogId
          ? {
              ...vlog,
              comments: (vlog.comments || []).filter(
                (comment) => comment.id !== commentId
              ),
            }
          : vlog
      )
    )
  }

  const createVlog = async ({ title, description, tags, videoFile }) => {
    const formData = new FormData()
    formData.append('title', title)
    formData.append('description', description || '')
    formData.append(
      'tags',
      Array.isArray(tags) ? JSON.stringify(tags) : String(tags || '')
    )
    if (videoFile) {
      formData.append('video', videoFile)
    }
    const created = await apiRequest('/api/vlogs', {
      method: 'POST',
      body: formData,
    })
    setVlogs((prev) => [created, ...prev])
    return created
  }

  const updateVlog = async (vlogId, { title, description, tags }) => {
    const updated = await apiRequest(`/api/vlogs/${vlogId}`, {
      method: 'PATCH',
      body: JSON.stringify({ title, description, tags }),
    })
    setVlogs((prev) =>
      prev.map((vlog) => (vlog.id === vlogId ? updated : vlog))
    )
    return updated
  }

  const deleteVlog = async (vlogId) => {
    await apiRequest(`/api/vlogs/${vlogId}`, { method: 'DELETE' })
    setVlogs((prev) => prev.filter((vlog) => vlog.id !== vlogId))
  }

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        loading,
        user,
        vlogs,
        refreshVlogs,
        login,
        register,
        logout,
        requestPasswordReset,
        updateProfile,
        incrementViews,
        toggleLike,
        addComment,
        deleteComment,
        createVlog,
        updateVlog,
        deleteVlog,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
