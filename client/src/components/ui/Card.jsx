function Card({ children, className = '', padding = 'p-5', ...props }) {
  return (
    <div
      className={`rounded-xl border border-slate-200/90 bg-white shadow-xs ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
