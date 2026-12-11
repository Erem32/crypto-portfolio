function SelectionButton({ children, isSelected = false, onClick }) {
  const PILL_BASE =
    "h-7 px-3 rounded-full text-xs bg-surface-2 text-fg-muted hover:bg-surface-3 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  const PILL_SELECTED =
    "h-7 px-3 rounded-full text-xs bg-accent text-white  focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  const className = isSelected ? PILL_SELECTED : PILL_BASE;

  return (
    <button className={className} onClick={onClick}>
      {children}
    </button>
  );
}

export default SelectionButton;
