import { FiMapPin, FiShoppingBag, FiUser } from "react-icons/fi";

type PricingMetricCardProps = {
  description: string;
  isHighlighted?: boolean;
  title: string;
  type: "location" | "orders" | "users";
};

function MetricIcon({
  isHighlighted,
  type,
}: {
  isHighlighted: boolean;
  type: PricingMetricCardProps["type"];
}) {
  const iconClassName = isHighlighted ? "text-white" : "text-[#7C3AED]";

  if (type === "users") {
    return <FiUser aria-hidden="true" className={`h-5 w-5 ${iconClassName}`} />;
  }

  if (type === "location") {
    return <FiMapPin aria-hidden="true" className={`h-5 w-5 ${iconClassName}`} />;
  }

  return <FiShoppingBag aria-hidden="true" className={`h-5 w-5 ${iconClassName}`} />;
}

export default function PricingMetricCard({
  description,
  isHighlighted = false,
  title,
  type,
}: PricingMetricCardProps) {
  return (
    <article
      className={`rounded-[14px] border px-4 py-4 ${
        isHighlighted
          ? "border-[#7C3AED] bg-linear-to-br from-[#8A2BE2] to-[#5B14D6] text-white shadow-[0_12px_30px_rgba(124,58,237,0.3)]"
          : "border-[#E9E2F7] bg-white text-[#111827]"
      }`}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12">
        <MetricIcon isHighlighted={isHighlighted} type={type} />
      </div>

      <h2 className="mt-4 text-[17px] font-semibold leading-none tracking-[-0.03em]">
        {title}
      </h2>

      <p
        className={`mt-2 text-[10px] leading-[1.45] tracking-[-0.02em] ${
          isHighlighted ? "text-white/80" : "text-[#6B7280]"
        }`}
      >
        {description}
      </p>
    </article>
  );
}
