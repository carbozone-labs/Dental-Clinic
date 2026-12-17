export default function SectionHeading({ eyebrow, title, children }: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold text-primary-hover">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-base leading-relaxed">{children}</p>}
    </div>
  );
}
