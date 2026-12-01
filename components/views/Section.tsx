export function Section({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return <section><h2 className="mx-0.5 mb-3 mt-[30px] flex items-center text-lg font-semibold">{title}{aside && <small className="ml-auto text-[13px] font-normal text-tx3">{aside}</small>}</h2>{children}</section>;
}
export const PageTitle = ({ title, sub }: { title: string; sub?: string }) => <><h1 className="mb-1.5 mt-2 text-[clamp(34px,7vw,48px)] font-semibold leading-[1.08] tracking-tight">{title}</h1>{sub && <p className="mb-6 text-sm text-tx2">{sub}</p>}</>;
export const JOB_GRID = "grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3";
