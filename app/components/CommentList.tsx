import type { Comment } from "../../types/database";
import { FiUser, FiCalendar } from "react-icons/fi";

interface CommentListProps {
  comments: Comment[];
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <p className="comments-empty">No comments yet. Be the first to comment!</p>
    );
  }

  return (
    <ul className="comment-list" role="list">
      {comments.map((c) => (
        <li key={c.id} className="comment-item">
          <div className="comment-avatar" aria-hidden="true">
            {c.name.charAt(0).toUpperCase()}
          </div>
          <div className="comment-body">
            <div className="comment-header">
              <span className="comment-name">
                <FiUser size={13} /> {c.name}
              </span>
              <span className="comment-date">
                <FiCalendar size={12} /> {formatDate(c.created_at)}
              </span>
            </div>
            <p className="comment-text">{c.comment}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
