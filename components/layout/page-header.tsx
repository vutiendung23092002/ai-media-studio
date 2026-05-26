type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
};

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="mb-6 max-w-4xl">
      {eyebrow ? (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-neonCyan">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-heading text-2xl font-bold uppercase tracking-[0.16em] text-textMain md:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-sm leading-6 text-textMuted">{description}</p>
      ) : null}
    </div>
  );
}
