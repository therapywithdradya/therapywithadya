/** A short numbered "how to" box at the top of an admin section. */
export function HowTo({ title, steps }: { title: string; steps: React.ReactNode[] }) {
  return (
    <details className="group rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-sm text-sky-950" open>
      <summary className="cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-800">
        {title}
      </summary>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5">
        {steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </details>
  );
}
