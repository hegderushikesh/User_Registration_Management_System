function PageContainer({ title, subtitle, actions = null, children }) {
  return (
    <section className="page-container">
      {(title || subtitle || actions) && (
        <header className="page-header">
          <div className="page-header-text">
            {title && <h1>{title}</h1>}
            {subtitle && <p className="page-subtitle">{subtitle}</p>}
          </div>
          {actions && <div className="page-header-actions">{actions}</div>}
        </header>
      )}
      <div className="page-content">{children}</div>
    </section>
  );
}

export default PageContainer;
