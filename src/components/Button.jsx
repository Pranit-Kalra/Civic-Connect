function Button({
  children,
  onClick,
  variant = 'primary',
  size = '',
  type = 'button',
  disabled = false,
  className = '',
  style
}) {
  const btnClass = `btn btn-${variant} ${size ? `btn-${size}` : ''} ${className}`.trim();

  return (
    <button
      type={type}
      className={btnClass}
      onClick={onClick}
      disabled={disabled}
      style={style}
    >
      {children}
    </button>
  );
}

export default Button;
