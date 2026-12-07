import Image from "next/image";

type FeatureCardProps = {
  title: string;
  description: string;
  artwork: string;
};

export default function FeatureCard({ title, description, artwork }: FeatureCardProps) {
  return (
    <article className="group flex h-full min-h-[310px] flex-col overflow-hidden rounded-[24px] border border-[#E5DFEB] bg-[#F4F0FA] p-7 shadow-[0_2px_5px_rgba(33,23,47,0.04)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(33,23,47,0.08)] motion-reduce:transition-none lg:p-8">
      <h2 className="text-xl font-semibold leading-8 tracking-normal text-[#21172F] sm:text-2xl sm:leading-9">
        {title}
      </h2>
      <p className="mt-3 text-[15px] leading-7 text-[#6B6476]">{description}</p>
      <div aria-hidden="true" className="mt-auto flex justify-end pt-5">
        <Image src={artwork} alt="" width={160} height={160} sizes="160px" className="h-36 w-36 object-contain transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none" />
      </div>
    </article>
  );
}
