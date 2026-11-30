export function LoadingDots({ label = "Loading" }: { label?: string }) {
  return (
    <span className="admin-chat-dots" role="status" aria-label={label}>
      <i />
      <i />
      <i />
    </span>
  );
}
