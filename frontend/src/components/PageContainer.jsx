function PageContainer({ title, subtitle, children }) {
  return (
    <section className="page-container">
      {(title || subtitle) && (
        <header className="page-header">
          {title && <h1>{title}</h1>}
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </header>
      )}
      <div className="page-content">{children}</div>
    </section>
  );
}

export default PageContainer;
