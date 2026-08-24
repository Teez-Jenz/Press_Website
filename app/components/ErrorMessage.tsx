interface ErrorMessageProps {
  title?: string;
  message?: string;
}

export function ErrorMessage({
  title = "Something went wrong",
  message = "We couldn't load the content. Please try again later.",
}: ErrorMessageProps) {
  return (
    <div className="error-wrap" role="alert">
      <div className="error-icon">⚠️</div>
      <h3 className="error-title">{title}</h3>
      <p className="error-message">{message}</p>
    </div>
  );
}
