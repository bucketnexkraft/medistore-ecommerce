export default function DomainLoading() {
  return (
    <div className="mx-auto max-w-[1162px] px-4 pb-24 pt-32 lg:px-8 lg:pb-32 lg:pt-40" aria-busy="true" aria-label="Loading domain setup">
      <div className="h-8 w-20 animate-pulse rounded-full bg-[#F3F4F6]" />
      <div className="mt-8 h-16 w-full max-w-[560px] animate-pulse rounded-xl bg-[#F3F4F6]" />
      <div className="mt-5 h-5 w-full max-w-[620px] animate-pulse rounded bg-[#F3F4F6]" />
      <div className="mt-8 h-[520px] animate-pulse rounded-[20px] border border-[#ECE7F5] bg-white" />
    </div>
  );
}
