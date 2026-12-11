function EmptyState({ text = "No results" }) {
  return (
    <div role="status" className="p-8 text-center text-sm text-fg-muted">
      {text}
    </div>
  );
}

export default EmptyState;
