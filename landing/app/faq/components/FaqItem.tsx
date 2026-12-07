import { LuPlus } from "react-icons/lu";

type FaqItemProps = {
  answer: string;
  defaultOpen?: boolean;
  question: string;
  number: number;
};

export default function FaqItem({ answer, defaultOpen = false, question, number }: FaqItemProps) {
  return (
    <details open={defaultOpen} className="group overflow-hidden rounded-[24px] border border-[#E5DFEB] bg-[#F4F0FA] shadow-[0_2px_5px_rgba(33,23,47,0.04)] transition-colors duration-200 open:border-[#D4C1EE] open:bg-white hover:border-[#C9B8E7] motion-reduce:transition-none">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-5 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--landing-primary)] sm:gap-4 sm:px-7 sm:py-6 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/70 text-xs font-semibold text-[#927DAE] group-open:bg-[#F1EAFB] group-open:text-[var(--landing-primary)]">
          {String(number).padStart(2, "0")}
        </span>
        <span className="flex-1 text-base font-semibold leading-7 tracking-normal text-[#21172F] sm:text-lg">
          {question}
        </span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E3D9EF] text-[var(--landing-primary)] group-open:border-[var(--landing-primary)] group-open:bg-[var(--landing-primary)] group-open:text-white">
          <LuPlus aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" />
        </span>
      </summary>
      <div className="px-5 pb-6 sm:pl-20 sm:pr-7">
        <p className="border-t border-[#EEE7F4] pt-4 text-[15px] leading-7 text-[#6B6476] sm:text-base sm:leading-8">{answer}</p>
      </div>
    </details>
  );
}
