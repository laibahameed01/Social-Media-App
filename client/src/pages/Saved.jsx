import React, { useEffect, useState } from 'react'
import { useAuth } from '@clerk/clerk-react'
import api from '../api/axios'
import PostCard from '../components/PostCard'
// import { setSavedPostIds } from '../features/user/userSlice'
// import { setSavedPostIds } from '../features/user/userSlice'

const Saved = () => {
  const { getToken } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSavedPosts = async () => {
      try {
        const { data } = await api.get('/api/user/saved-posts', {
          headers: { Authorization: `Bearer ${await getToken()}` }
        })

        if (data.success) {
          setPosts(data.posts)
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchSavedPosts()
  }, [])

  const handleUnsave = (postId) => {
    setPosts(prev => prev.filter(post => post._id !== postId))
  }

  // if (loading) return <p className="text-center">Loading...</p>

  return (
    <div className="flex flex-col items-center gap-4">
      {posts.length === 0 && (
        <p className="text-gray-500">No saved posts yet</p>
      )}

      {posts.map(post => (
        <PostCard
          key={post._id}
          post={post}
          onUnsave={handleUnsave}
        />
      ))}
    </div>
  )
}

export default Saved
