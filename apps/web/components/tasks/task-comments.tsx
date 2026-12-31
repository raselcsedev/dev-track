"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { getMe, type AuthUser } from "@/lib/api/auth";
import {
  getTaskComments,
  createComment,
  updateComment,
  deleteComment,
  type TaskComment,
} from "@/lib/api/comments";

interface TaskCommentsProps {
  taskId: number;
}

export default function TaskComments({ taskId }: TaskCommentsProps) {
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [content, setContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const fetchComments = useCallback(async () => {
    try {
      setError("");
      const data = await getTaskComments(taskId);
      setComments(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load comments",
      );
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    async function initialize() {
      try {
        const currentUser = await getMe();
        setUser(currentUser);
      } catch {
        setError("Unable to identify the current user.");
      }
    }

    initialize();
    fetchComments();
  }, [fetchComments]);

  async function handleCreateComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    try {
      setSaving(true);
      setError("");

      const newComment = await createComment(taskId, {
        content: trimmedContent,
      });

      setComments((previous) => [...previous, newComment]);
      setContent("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create comment",
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(comment: TaskComment) {
    setEditingCommentId(comment.id);
    setEditingContent(comment.content);
    setError("");
  }

  function cancelEditing() {
    setEditingCommentId(null);
    setEditingContent("");
  }

  async function handleUpdateComment(
    e: FormEvent<HTMLFormElement>,
    commentId: number,
  ) {
    e.preventDefault();

    const trimmedContent = editingContent.trim();
    if (!trimmedContent) {
      setError("Comment cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const updatedComment = await updateComment(commentId, {
        content: trimmedContent,
      });

      setComments((previous) =>
        previous.map((comment) =>
          comment.id === commentId ? updatedComment : comment,
        ),
      );

      cancelEditing();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update comment",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteComment(commentId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(commentId);
      setError("");

      await deleteComment(commentId);

      setComments((previous) =>
        previous.filter((comment) => comment.id !== commentId),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete comment",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700">
      <h4 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
        Comments ({comments.length})
      </h4>

      {error && (
        <p className="mb-3 rounded-md bg-red-50 p-2 text-xs text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-xs text-gray-500">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="mb-3 text-xs text-gray-500">No comments yet.</p>
      ) : (
        <div className="mb-4 space-y-3">
          {comments.map((comment) => {
            const isOwner = user?.id === comment.userId;
            const isEditing = editingCommentId === comment.id;

            return (
              <div
                key={comment.id}
                className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/70"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                      {comment.user.name}
                    </span>
                    <span className="ml-2 text-[10px] text-gray-500">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {isOwner && !isEditing && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEditing(comment)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment.id)}
                        disabled={deletingId === comment.id}
                        className="text-xs text-red-600 hover:underline disabled:opacity-50"
                      >
                        {deletingId === comment.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <form
                    onSubmit={(e) => handleUpdateComment(e, comment.id)}
                    className="space-y-2"
                  >
                    <textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      maxLength={5000}
                      rows={3}
                      className="w-full rounded-md border border-gray-300 bg-white p-2 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={saving || !editingContent.trim()}
                        className="rounded-md bg-blue-600 px-3 py-1 text-xs text-white disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save"}
                      </button>

                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-700 dark:border-gray-600 dark:text-gray-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="whitespace-pre-wrap break-words text-sm text-gray-700 dark:text-gray-300">
                    {comment.content}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleCreateComment} className="space-y-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          maxLength={5000}
          rows={2}
          className="w-full rounded-md border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            {content.length}/5000
          </span>

          <button
            type="submit"
            disabled={saving || !content.trim()}
            className="rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Posting..." : "Add Comment"}
          </button>
        </div>
      </form>
    </section>
  );
}