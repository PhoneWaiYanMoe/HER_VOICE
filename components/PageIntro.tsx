export function PageIntro({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em]">{title}</h1>
      {sub && <p className="mt-0.5 text-mu">{sub}</p>}
    </div>
  );
}
