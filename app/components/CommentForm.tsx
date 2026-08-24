"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { FiSend } from "react-icons/fi";

interface CommentFormProps {
  newsId: string;
}

export function CommentForm({ newsId }: CommentFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !comment.trim()) return;

    setStatus("loading");
    setErrorMsg("");

    const { error } = await supabase.from("comments").insert({
      news_id: newsId,
      name: name.trim(),
      email: email.trim(),
      comment: comment.trim(),
      is_approved: false,
    });

    if (error) {
      setStatus("error");
      setErrorMsg("Failed to submit comment. Please try again.");
    } else {
      setStatus("success");
      setName("");
      setEmail("");
      setComment("");
    }
  }

  if (status === "success") {
    return (
      <div className="comment-form-success" role="alert">
        <span className="comment-form-success__icon">✓</span>
        <div>
          <strong>Comment submitted!</strong>
          <p>Your comment is pending approval and will appear once reviewed.</p>
        </div>
      </div>
    );
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit} noValidate>
      <h3 className="comment-form__title">Leave a Comment</h3>
      <p className="comment-form__note">
        Your comment will appear after moderation.
      </p>

      <div className="comment-form__row">
        <div className="comment-form__field">
          <label htmlFor="comment-name" className="comment-form__label">Name *</label>
          <input
            id="comment-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="comment-form__input"
            placeholder="Your name"
            required
            disabled={status === "loading"}
          />
        </div>
        <div className="comment-form__field">
          <label htmlFor="comment-email" className="comment-form__label">Email *</label>
          <input
            id="comment-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="comment-form__input"
            placeholder="your@email.com"
            required
            disabled={status === "loading"}
          />
        </div>
      </div>

      <div className="comment-form__field">
        <label htmlFor="comment-text" className="comment-form__label">Comment *</label>
        <textarea
          id="comment-text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="comment-form__textarea"
          placeholder="Write your comment..."
          rows={5}
          required
          disabled={status === "loading"}
        />
      </div>

      {status === "error" && (
        <p className="comment-form__error" role="alert">{errorMsg}</p>
      )}

      <button
        type="submit"
        className="comment-form__submit"
        disabled={status === "loading"}
        id="comment-submit-btn"
      >
        <FiSend size={15} />
        {status === "loading" ? "Submitting…" : "Post Comment"}
      </button>
    </form>
  );
}
