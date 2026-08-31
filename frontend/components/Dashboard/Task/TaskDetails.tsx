"use client";

import React, { useEffect, useState } from "react";
import { useTaskStore } from "@/context/TaskContext";
import { useTaskCommentStore } from "@/context/TaskCommentContext";
import { useAuthStore } from "@/context/AuthContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import { MessageSquare, Calendar, Flag, User as UserIcon, Building2, Send, Trash2, Edit2 } from "lucide-react";

export default function TaskDetails({ taskId }: { taskId: string }) {
  const { getTask, currentTask, taskLoading, updateTaskStatus } = useTaskStore();
  const { comments, getTaskComments, createTaskComment, updateTaskComment, deleteTaskComment, commentLoading } = useTaskCommentStore();
  const profile = useAuthStore((state) => state.profile);

  const [newComment, setNewComment] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState("");
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (taskId) {
      setIsInitializing(true);
      Promise.all([
        getTask(taskId).catch((e) => console.error("getTask failed", e)),
        getTaskComments(taskId).catch((e) => console.error("getTaskComments failed", e))
      ]).finally(() => {
        if (isMounted) {
          setIsInitializing(false);
        }
      });
    }
    return () => { isMounted = false; };
  }, [taskId]);

  // If initializing is done, but we still don't have a task and we aren't fetching a task globally, show not found.
  if (isInitializing) {
    return (
      <div className="flex justify-center py-20">
        <Loading />
      </div>
    );
  }

  if (!currentTask) {
    return (
      <div className="flex justify-center py-20 text-white/50">
        Task not found.
      </div>
    );
  }

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    await updateTaskStatus(taskId, e.target.value);
    getTask(taskId); // Refresh task to sync up history/completedDate
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    await createTaskComment(taskId, newComment);
    setNewComment("");
    getTaskComments(taskId); // refresh list
  };

  const handleUpdateComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCommentText.trim() || !editingCommentId) return;
    await updateTaskComment(editingCommentId, editCommentText);
    setEditingCommentId(null);
    setEditCommentText("");
    getTaskComments(taskId);
  };

  const handleDeleteComment = async (commentId: string) => {
    if (confirm("Are you sure you want to delete this comment?")) {
      await deleteTaskComment(commentId);
      getTaskComments(taskId);
    }
  };

  const priorityColors = {
    low: "bg-blue-500/10 text-blue-500",
    medium: "bg-amber-500/10 text-amber-500",
    high: "bg-orange-500/10 text-orange-500",
    urgent: "bg-red-500/10 text-red-500",
  };

  return (
    <div className="w-full mx-auto space-y-6">
      {/* Header Card */}
      <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">{currentTask.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-400">
              <span className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${priorityColors[currentTask.priority]}`}>
                {currentTask.priority} Priority
              </span>

              {currentTask.dueDate && (
                <div className="flex items-center gap-1.5">
                  <Calendar size={16} />
                  <span>Due {new Date(currentTask.dueDate).toLocaleDateString()}</span>
                </div>
              )}

              {currentTask.project && typeof currentTask.project === "object" && (
                <div className="flex items-center gap-1.5">
                  <Building2 size={16} />
                  <span>{currentTask.project.name}</span>
                </div>
              )}

              {currentTask.assignedTo && typeof currentTask.assignedTo === "object" && (
                <div className="flex items-center gap-1.5 text-indigo-300">
                  <UserIcon size={16} />
                  <span>Assigned to {currentTask.assignedTo.name}</span>
                </div>
              )}

              {currentTask.reviewBy && typeof currentTask.reviewBy === "object" && (
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <UserIcon size={16} />
                  <span>Review by {currentTask.reviewBy.name}</span>
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <label className="text-sm text-zinc-400 font-medium">Status:</label>
            <select
              value={currentTask.status}
              onChange={handleStatusChange}
              className="px-4 py-2 text-sm font-semibold border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 capitalize"
            >
              <option value="to-do" className="bg-[#12151c]">To Do</option>
              <option value="in-progress" className="bg-[#12151c]">In Progress</option>
              <option value="review" className="bg-[#12151c]">Review</option>
              <option value="completed" className="bg-[#12151c]">Completed</option>
            </select>
          </div>
        </div>

        {currentTask.description && (
          <div className="mt-6 pt-6 border-t border-white/5">
            <h3 className="text-sm font-semibold text-white/80 mb-3">Description</h3>
            <p className="text-zinc-300 text-sm whitespace-pre-wrap">{currentTask.description}</p>
          </div>
        )}
      </div>

      {/* Comments Section */}
      <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <MessageSquare size={20} className="text-white/80" />
          <h2 className="text-lg font-bold text-white">Discussion</h2>
          <span className="bg-white/10 text-white/70 text-xs px-2 py-0.5 rounded-full font-medium ml-2">
            {comments.length}
          </span>
        </div>

        {/* Comment Input */}
        <form onSubmit={handleAddComment} className="mb-8">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold shrink-0 capitalize">
              {profile?.name?.[0] || "U"}
            </div>
            <div className="flex-1 relative">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                className="w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.02] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 resize-none"
              />
              <button
                type="submit"
                disabled={commentLoading || !newComment.trim()}
                className="absolute bottom-3 right-3 p-2 bg-white text-black rounded-lg hover:bg-white/90 transition disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </form>

        {/* Comments List */}
        <div className="space-y-6">
          {comments.length === 0 && !commentLoading ? (
            <p className="text-center text-zinc-500 text-sm py-4">No comments yet. Be the first to start the discussion!</p>
          ) : (
            comments.map((comment) => {
              const isOwner = profile?._id === comment.commentedBy._id || profile?.type === "admin" || profile?.type === "super-admin";
              const isEditing = editingCommentId === comment._id;

              return (
                <div key={comment._id} className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 text-white/70 flex items-center justify-center font-bold shrink-0 capitalize">
                    {comment.commentedBy.name[0]}
                  </div>
                  <div className="flex-1 bg-white/[0.02] border border-white/5 rounded-2xl rounded-tl-none p-4 group">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-semibold text-white text-sm mr-2">{comment.commentedBy.name}</span>
                        <span className="text-xs text-zinc-500">{new Date(comment.createdAt).toLocaleString()}</span>
                      </div>
                      {isOwner && !isEditing && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                          <button onClick={() => { setEditingCommentId(comment._id); setEditCommentText(comment.text); }} className="text-zinc-400 hover:text-white transition">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDeleteComment(comment._id)} className="text-red-400 hover:text-red-300 transition">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <form onSubmit={handleUpdateComment} className="mt-2">
                        <textarea
                          value={editCommentText}
                          onChange={(e) => setEditCommentText(e.target.value)}
                          className="w-full px-3 py-2 border border-white/20 rounded-lg bg-black/20 text-white outline-none text-sm mb-2"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <button type="submit" disabled={commentLoading} className="px-3 py-1.5 bg-white text-black text-xs font-semibold rounded hover:bg-white/90">
                            Save
                          </button>
                          <button type="button" onClick={() => setEditingCommentId(null)} className="px-3 py-1.5 bg-transparent border border-white/20 text-white text-xs font-semibold rounded hover:bg-white/10">
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="text-sm text-zinc-300 whitespace-pre-wrap">{comment.text}</p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
