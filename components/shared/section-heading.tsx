interface Props {
  title: string;
}

export default function SectionHeading({
  title,
}: Props) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-xs uppercase tracking-widest text-[#7a84a0] font-bold">
        {title}
      </h2>
    </div>
  );
}
