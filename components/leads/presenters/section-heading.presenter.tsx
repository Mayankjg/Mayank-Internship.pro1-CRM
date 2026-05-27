interface Props {
  title: string;
}

export function SectionHeadingPresenter({ title }: Props) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-xs uppercase tracking-widest text-label font-bold">
        {title}
      </h2>
    </div>
  );
}
