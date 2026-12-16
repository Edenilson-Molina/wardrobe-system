import { Spinner } from "@/components/ui/spinner";

const Loading = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[calc(100vh-11rem)] w-full flex-1 flex-col items-center justify-center gap-3 py-12"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#CDC6BA]/70 bg-white/90 shadow-sm dark:border-[#2B3B4E] dark:bg-[#111C2B]">
        <Spinner
          aria-label="Cargando"
          className="size-6 text-[#B4885D] dark:text-[#EEBD8E]"
        />
      </div>
      <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#4B463E] dark:text-[#B4C0CE]">
        Cargando vista…
      </span>
    </div>
  );
};

export default Loading;
