function Toast({ message, type = 'info', onClose }) {
  if (!message) return null

  return (
    <div className={`toast toast-${type}`} role="status" aria-live="polite">
      <span>{message}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="닫기">
        ×
      </button>
    </div>
  )
}

export default Toast
