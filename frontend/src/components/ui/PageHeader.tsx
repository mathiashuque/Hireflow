type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
};

/** One clear title, optional supporting context, and a predictable slot for primary actions. */
export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-sm text-text-muted">{eyebrow}</p>
        ) : null}
        <h1 className={`text-3xl font-semibold tracking-tight text-balance break-words text-text-primary sm:text-4xl ${eyebrow ? "mt-1" : ""}`}>
          {title}
        </h1>
        {description ? <p className="mt-2 text-text-secondary">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
