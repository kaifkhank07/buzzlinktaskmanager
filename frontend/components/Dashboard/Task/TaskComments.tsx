"use client";

import React, { useEffect, useState } from "react";
import { useTaskCommentStore } from "@/context/TaskCommentContext";
import { useAuthStore } from "@/context/AuthContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import {
    Send,
    Trash2,
    Edit2,
    MessageSquare,
} from "lucide-react";

interface Props {
    taskId: string;
}

export default function TaskComments({
    taskId,
}: Props) {
    const profile = useAuthStore((state) => state.profile);

    const {
        comments,
        commentLoading,
        getTaskComments,
        createTaskComment,
        updateTaskComment,
        deleteTaskComment,
    } = useTaskCommentStore();

    const [newComment, setNewComment] = useState("");

    const [editingCommentId, setEditingCommentId] =
        useState<string | null>(null);

    const [editCommentText, setEditCommentText] =
        useState("");

    useEffect(() => {
        getTaskComments(taskId);
    }, [taskId]);

    const addComment = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        if (!newComment.trim()) return;

        await createTaskComment(taskId, newComment);

        setNewComment("");

        getTaskComments(taskId);
    };

    const saveComment = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        if (!editingCommentId) return;

        await updateTaskComment(
            editingCommentId,
            editCommentText
        );

        setEditingCommentId(null);
        setEditCommentText("");

        getTaskComments(taskId);
    };

    const removeComment = async (id: string) => {
        if (!confirm("Delete comment?")) return;

        await deleteTaskComment(id);

        getTaskComments(taskId);
    };

    if (commentLoading && comments.length === 0) {
        return (
            <div className="py-10 flex justify-center">
                <Loading />
            </div>
        );
    }

    return (
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 shadow-sm">
            {/* Header */}
            <div className="flex items-center gap-2 mb-6">
                <MessageSquare size={20} className="text-white/80" />
                <h2 className="text-lg font-bold text-white">
                    Discussion
                </h2>
                <span className="bg-white/10 text-white/70 text-xs px-2 py-0.5 rounded-full font-medium ml-2">
                    {comments.length}
                </span>
            </div>

            {/* Add Comment */}
            <form onSubmit={addComment} className="mb-8">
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

            {/* Comment List */}
            <div className="space-y-6">
                {comments.length === 0 && !commentLoading ? (
                    <p className="text-center text-zinc-500 text-sm py-4">
                        No comments yet. Be the first to start the discussion!
                    </p>
                ) : (
                    comments.map((comment) => {
                        const isOwner =
                            profile?._id === comment.commentedBy._id ||
                            profile?.type === "admin" ||
                            profile?.type === "super-admin";

                        const isEditing =
                            editingCommentId === comment._id;

                        return (
                            <div
                                key={comment._id}
                                className="flex gap-3"
                            >

                                <div className="w-10 h-10 rounded-full bg-white/10 text-white/70 flex items-center justify-center font-bold shrink-0 capitalize">
                                    {comment.commentedBy.name[0]}
                                </div>
                                <div className="flex-1 bg-white/[0.02] border border-white/5 rounded-2xl rounded-tl-none p-4 group">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <span className="font-semibold text-white text-sm mr-2">
                                                {comment.commentedBy.name}
                                            </span>

                                            <span className="text-xs text-zinc-500">
                                                {new Date(comment.createdAt).toLocaleString()}
                                            </span>
                                        </div>

                                        {isOwner && !isEditing && (
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingCommentId(comment._id);
                                                        setEditCommentText(comment.text);
                                                    }}
                                                    className="text-zinc-400 hover:text-white transition"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        removeComment(comment._id)
                                                    }
                                                    className="text-red-400 hover:text-red-300 transition"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {isEditing ? (
                                        <form
                                            onSubmit={saveComment}
                                            className="mt-2"
                                        >
                                            <textarea
                                                rows={2}
                                                value={editCommentText}
                                                onChange={(e) =>
                                                    setEditCommentText(
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-3 py-2 border border-white/20 rounded-lg bg-black/20 text-white outline-none text-sm mb-2"
                                            />

                                            <div className="flex gap-2">
                                                <button
                                                    type="submit"
                                                    disabled={commentLoading}
                                                    className="px-3 py-1.5 bg-white text-black text-xs font-semibold rounded hover:bg-white/90"
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setEditingCommentId(null)
                                                    }
                                                    className="px-3 py-1.5 bg-transparent border border-white/20 text-white text-xs font-semibold rounded hover:bg-white/10"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <p className="text-sm text-zinc-300 whitespace-pre-wrap">
                                            {comment.text}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}

            </div>
        </div>
    );
}