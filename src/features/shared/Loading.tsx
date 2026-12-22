import { Spinner } from "@/components/ui/spinner";

const Loading = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex w-full flex-1 flex-col items-center justify-center gap-3 py-8"
    >
      <Spinner
        aria-label="Cargando"
        className="size-8 text-[#7C5730] dark:text-[#EEBD8E]"
      />
      <span className="text-base font-medium text-[#4B463E]/85 dark:text-[#B4C0CE]/85">
        Cargando…
      </span>
    </div>
  );
};

export default Loading;
