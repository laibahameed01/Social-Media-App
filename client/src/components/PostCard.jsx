import React, { useState } from 'react'
import { BadgeCheck, Heart, MessageCircle, Share2, Bookmark } from 'lucide-react'
import moment from 'moment'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useAuth } from '@clerk/clerk-react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { toggleSavedPost } from '../features/user/userSlice'

const PostCard = ({ post, onUnsave }) => {

    const postWithHashtags = post.content.replace(
        /(#\w+)/g,
        '<span class="text-indigo-600">$1</span>'
    )

    const [likes, setLikes] = useState(post.likes_count)

    const currentUser = useSelector(state => state.user.value)
    const savedPosts = useSelector(state => state.user.savedPosts || [])

    const dispatch = useDispatch()
    const { getToken } = useAuth()
    const navigate = useNavigate()

    const isSaved = savedPosts.includes(post._id)

    // ❤️ LIKE
    const handleLike = async () => {
        try {
            const { data } = await api.post(
                '/api/post/like',
                { postId: post._id },
                { headers: { Authorization: `Bearer ${await getToken()}` } }
            )

            if (data.success) {
                setLikes(prev =>
                    prev.includes(currentUser._id)
                        ? prev.filter(id => id !== currentUser._id)
                        : [...prev, currentUser._id]
                )
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // 🔖 SAVE / UNSAVE (REAL-TIME)
    const handleSave = async () => {
        try {
            const { data } = await api.post(
                '/api/user/save-post',
                { postId: post._id },
                { headers: { Authorization: `Bearer ${await getToken()}` } }
            )

            if (data.success) {
                dispatch(toggleSavedPost(post._id))

                // 🔥 REMOVE FROM SAVED PAGE INSTANTLY
                if (isSaved && onUnsave) {
                    onUnsave(post._id)
                }

                toast.success(data.saved ? 'Post saved' : 'Post unsaved')
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <div className="bg-white rounded-xl shadow p-4 space-y-4 w-full max-w-2xl">

            {/* USER INFO */}
            <div
                onClick={() => navigate('/profile/' + post.user._id)}
                className="inline-flex items-center gap-3 cursor-pointer"
            >
                <img
                    src={post.user.profile_picture}
                    className="w-10 h-10 rounded-full shadow"
                />
                <div>
                    <div className="flex items-center space-x-1">
                        <span>{post.user.full_name}</span>
                        <BadgeCheck className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="text-gray-500 text-sm">
                        @{post.user.username} • {moment(post.createdAt).fromNow()}
                    </div>
                </div>
            </div>

            {/* CONTENT */}
            {post.content && (
                <div
                    className="text-gray-800 text-sm whitespace-pre-line"
                    dangerouslySetInnerHTML={{ __html: postWithHashtags }}
                />
            )}

            {/* IMAGES */}
            <div className="grid grid-cols-2 gap-2">
                {post.image_urls.map((img, index) => (
                    <img
                        key={index}
                        src={img}
                        className={`w-full h-48 object-cover rounded-lg ${
                            post.image_urls.length === 1 && 'col-span-2 h-auto'
                        }`}
                    />
                ))}
            </div>

            {/* ACTIONS */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-300">
                <div className="flex items-center gap-4 text-gray-600 text-sm">
                    <div className="flex items-center gap-1">
                        <Heart
                            onClick={handleLike}
                            className={`w-4 h-4 cursor-pointer ${
                                likes.includes(currentUser._id) &&
                                'text-red-500 fill-red-500'
                            }`}
                        />
                        <span>{likes.length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>12</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Share2 className="w-4 h-4" />
                        <span>7</span>
                    </div>
                </div>

                {/* 🔖 SAVE */}
                <Bookmark
                    onClick={handleSave}
                    className={`w-4 h-4 cursor-pointer ${
                        isSaved
                            ? 'text-indigo-600 fill-indigo-600'
                            : 'text-gray-500'
                    }`}
                />
            </div>
        </div>
    )
}

export default PostCard
