export function ChatMessage({ role, children }: { role: "user" | "agent"; children: React.ReactNode }) {
  return <div className={`my-2 max-w-[86%] rounded-[22px] px-4 py-3 text-[14.5px] ${role === "user" ? "ml-auto rounded-br-lg border border-ac/35 bg-ac/20" : "rounded-bl-lg border border-white/10 bg-white/[.07] backdrop-blur-xl"}`}>{children}</div>;
}
