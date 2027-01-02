export function PageIntro({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h1 className="text-[32px] leading-[1.15] font-bold tracking-[-0.03em]">{title}</h1>
      {sub && <p className="mt-0.5 text-mu">{sub}</p>}
    </div>
  );
}
