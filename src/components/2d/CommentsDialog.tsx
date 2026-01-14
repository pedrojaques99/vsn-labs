'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { X, Send, Trash2 } from 'lucide-react'
import { mixService, type Comment, type Mix } from '@/lib/supabase'

interface CommentsDialogProps {
  isOpen: boolean
  mix: Mix | null
  onClose: () => void
  user: unknown
}

export default function CommentsDialog({
  isOpen,
  mix,
  onClose,
  user
}: CommentsDialogProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({})
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null)

  const loadComments = useCallback(async () => {
    if (!mix || !isOpen) return

    try {
      setLoading(true)
      setError(null)
      const data = await mixService.getComments(mix.id)
      setComments(data)
    } catch (err) {
      console.error('Error loading comments:', err)
      setError(err instanceof Error ? err.message : 'Failed to load comments')
    } finally {
      setLoading(false)
    }
  }, [mix, isOpen])

  useEffect(() => {
    if (isOpen && mix) {
      loadComments()
    } else {
      setComments([])
      setNewComment('')
      setReplyingTo(null)
      setReplyContent('')
      setError(null)
      setAvatarErrors({})
    }
  }, [isOpen, mix, loadComments])

  const handleAvatarError = (commentId: string) => {
    setAvatarErrors(prev => ({
      ...prev,
      [commentId]: true
    }))
  }

  const handleSubmitComment = async () => {
    if (!mix || !newComment.trim() || submitting || !user) return

    try {
      setSubmitting(true)
      const comment = await mixService.createComment(mix.id, newComment)
      setComments(prev => [...prev, comment])
      setNewComment('')
      // Refresh comments to get updated counts
      loadComments()
    } catch (err) {
      console.error('Error creating comment:', err)
      setError(err instanceof Error ? err.message : 'Failed to create comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmitReply = async (parentId: string) => {
    if (!mix || !replyContent.trim() || submitting || !user) return

    try {
      setSubmitting(true)
      const reply = await mixService.createComment(mix.id, replyContent, parentId)
      setComments(prev => [...prev, reply])
      setReplyContent('')
      setReplyingTo(null)
      // Refresh comments to get updated counts
      loadComments()
    } catch (err) {
      console.error('Error creating reply:', err)
      setError(err instanceof Error ? err.message : 'Failed to create reply')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return

    try {
      await mixService.deleteComment(commentId)
      setComments(prev => prev.filter(c => c.id !== commentId && c.parent_comment_id !== commentId))
      loadComments()
    } catch (err) {
      console.error('Error deleting comment:', err)
      setError(err instanceof Error ? err.message : 'Failed to delete comment')
    }
  }

  const handleToggleLike = async (commentId: string) => {
    if (!user) return

    try {
      await mixService.toggleCommentLike(commentId)
      setComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? {
                ...c,
                is_liked: !c.is_liked,
                likes_count: c.is_liked ? c.likes_count - 1 : c.likes_count + 1
              }
            : c
        )
      )
    } catch (err) {
      console.error('Error toggling like:', err)
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  const renderComment = (comment: Comment, isReply = false) => {
    const replies = comments.filter(c => c.parent_comment_id === comment.id)
    const isOwnComment = !!(user && typeof user === 'object' && user !== null && 'id' in user && (user as { id: string }).id === comment.user_id)

    return (
      <div key={comment.id} className={isReply ? 'ml-8 mt-3 pl-4 border-l-2 border-[var(--theme-glass-border)]' : 'mt-6 pb-6 border-b border-[var(--theme-glass-border)] last:border-b-0'}>
        <div className="flex items-start gap-4">
          {comment.profiles?.avatar_url && !avatarErrors[comment.id] ? (
            <img
              src={comment.profiles.avatar_url}
              alt={comment.profiles.name || 'User'}
              className="w-10 h-10 rounded-full border-2 border-[var(--theme-glass-border)] flex-shrink-0 shadow-sm"
              onError={() => handleAvatarError(comment.id)}
            />
          ) : (
            <div className="w-10 h-10 rounded-full border-2 border-[var(--theme-glass-border)] bg-[var(--theme-glass-bg)] flex items-center justify-center flex-shrink-0 text-base shadow-sm">
              🙍🏻
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-sm font-mono font-semibold text-[var(--theme-text)]">
                {comment.profiles?.name || 'Anonymous'}
              </span>
              <span className="text-[11px] text-[var(--theme-text-secondary)] opacity-70">
                {formatTimeAgo(comment.created_at)}
              </span>
            </div>
            <p className="text-sm text-[var(--theme-text)] leading-relaxed mb-3 px-1">
              {comment.content}
            </p>
            <div className="flex items-center gap-4 px-1">
              <button
                onClick={() => handleToggleLike(comment.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-all cursor-pointer active:scale-95 ${
                  comment.is_liked
                    ? 'text-[var(--theme-accent)] hover:opacity-80 bg-[var(--theme-accent)]/10'
                    : 'text-[var(--theme-text-secondary)] hover:text-[var(--theme-accent)] hover:bg-[var(--theme-glass-hover)]'
                }`}
                disabled={!user}
                title={comment.is_liked ? 'Unlike' : 'Like'}
              >
                <span className="text-sm">{comment.is_liked ? '❤️' : '🤍'}</span>
                <span className="text-xs font-mono">{comment.likes_count || 0}</span>
              </button>
              {!isReply && (
                <button
                  onClick={() => {
                    setReplyingTo(replyingTo === comment.id ? null : comment.id)
                    setReplyContent('')
                    setTimeout(() => replyTextareaRef.current?.focus(), 0)
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--theme-text-secondary)] hover:text-[var(--theme-accent)] hover:bg-[var(--theme-glass-hover)] rounded-sm transition-all cursor-pointer active:scale-95"
                  title="Reply"
                >
                  <span className="text-sm">💬</span>
                  <span>Reply</span>
                </button>
              )}
              {isOwnComment && (
                <button
                  onClick={() => handleDeleteComment(comment.id)}
                  className="px-3 py-1.5 text-xs text-[var(--theme-text-secondary)] hover:text-red-400 hover:bg-red-400/10 rounded-sm transition-all cursor-pointer active:scale-95"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            {replyingTo === comment.id && (
              <div className="mt-4 ml-2 flex gap-3">
                <textarea
                  ref={replyTextareaRef}
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      e.preventDefault()
                      handleSubmitReply(comment.id)
                    }
                    if (e.key === 'Escape') {
                      setReplyingTo(null)
                      setReplyContent('')
                    }
                  }}
                  placeholder="Write a reply..."
                  className="flex-1 px-3 py-2.5 text-sm glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none resize-none min-h-[70px] rounded-sm"
                  maxLength={1000}
                />
                <button
                  onClick={() => handleSubmitReply(comment.id)}
                  disabled={!replyContent.trim() || submitting}
                  className="px-4 py-2.5 glass-theme hover:bg-[var(--theme-glass-hover)] rounded-sm text-sm text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 flex items-center gap-2 h-fit"
                >
                  <Send size={14} />
                </button>
              </div>
            )}
            {replies.length > 0 && (
              <div className="mt-4 space-y-0">
                {replies.map(reply => renderComment(reply, true))}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (!isOpen || !mix) return null

  const topLevelComments = comments.filter(c => !c.parent_comment_id)

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[85vh] overflow-hidden glass-theme-static rounded-xl shadow-2xl flex flex-col border border-[var(--theme-glass-border)]">
        {/* Header */}
        <div className="sticky top-0 glass-theme-static backdrop-blur-md border-b-2 border-[var(--theme-glass-border)] px-6 py-5 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <div className="text-2xl">💬</div>
            <div className="flex flex-col">
              <h2 className="text-xl font-mono font-bold text-[var(--theme-text)]">
                COMMENTS
              </h2>
              <span className="text-xs text-[var(--theme-text-secondary)] opacity-70 mt-0.5">
                {mix.name}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-glass-hover)] transition-all p-2 rounded-sm cursor-pointer active:scale-95"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {error && (
            <div className="mb-6 p-4 glass-theme rounded-lg border-2 border-red-400/40 bg-red-400/5">
              <p className="text-sm text-red-400 font-medium">{error}</p>
            </div>
          )}

          {/* Comment Form */}
          {user ? (
            <div className="mb-8 pb-6 border-b-2 border-[var(--theme-glass-border)]">
              <div className="flex gap-3 mb-2">
                <textarea
                  ref={textareaRef}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      e.preventDefault()
                      handleSubmitComment()
                    }
                  }}
                  placeholder="Write a comment..."
                  className="flex-1 px-4 py-3 text-sm glass-input text-[var(--theme-text)] placeholder-[var(--theme-text-secondary)] focus:border-[var(--theme-accent)] focus:outline-none resize-none min-h-[100px] rounded-lg"
                  maxLength={1000}
                />
                <button
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim() || submitting}
                  className="px-5 py-3 glass-theme hover:bg-[var(--theme-glass-hover)] rounded-lg text-sm font-medium text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 flex items-center gap-2 h-fit"
                >
                  <Send size={16} />
                  <span>Post</span>
                </button>
              </div>
              <p className="text-[11px] text-[var(--theme-text-secondary)] opacity-60 ml-1">
                Ctrl+Enter to submit
              </p>
            </div>
          ) : (
            <div className="mb-6 p-4 glass-theme rounded-lg text-center border border-[var(--theme-glass-border)]">
              <p className="text-sm text-[var(--theme-text-secondary)]">
                Please sign in to comment
              </p>
            </div>
          )}

          {/* Comments List */}
          {loading ? (
            <div className="text-center py-12 text-[var(--theme-text-secondary)]">
              <div className="flex items-center justify-center gap-3 mb-3">
                <div className="w-5 h-5 border-2 border-[var(--theme-accent)] border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm">Loading comments...</p>
              </div>
            </div>
          ) : topLevelComments.length > 0 ? (
            <div className="space-y-0">{topLevelComments.map(comment => renderComment(comment))}</div>
          ) : (
            <div className="text-center py-12 text-[var(--theme-text-secondary)]">
              <div className="text-4xl mb-3 opacity-50">💬</div>
              <p className="text-sm font-medium mb-1">No comments yet</p>
              <p className="text-xs opacity-60">Be the first to comment!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

