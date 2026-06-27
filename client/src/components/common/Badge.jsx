const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary: 'badge-primary', success: 'badge-success',
    warning: 'badge-warning', danger: 'badge-danger', gray: 'badge-gray',
  };
  return <span className={`badge ${variants[variant]} ${className}`}>{children}</span>;
};

export default Badge;
