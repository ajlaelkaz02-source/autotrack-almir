export function Plate({ value }: { value: string }) {
  return (
    <span className="inline-flex items-stretch overflow-hidden rounded-sm border-2 border-foreground bg-card font-mono text-sm font-semibold leading-none">
      <span className="flex items-center bg-primary px-1 text-[9px] text-primary-foreground">
        BIH
      </span>
      <span className="px-2 py-1 tracking-wider">{value}</span>
    </span>
  );
}
