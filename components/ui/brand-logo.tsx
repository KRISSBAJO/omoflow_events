import { cn } from '@/lib/utils';

type BrandLogoProps = {
  className?: string;
};

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative grid h-11 w-11 place-items-center rounded-2xl bg-[linear-gradient(145deg,#2f6dff,#5bb5ff)] text-white shadow-[0_10px_25px_rgba(47,109,255,0.35)]">
        <div className="absolute inset-[7px] rounded-[14px] border border-white/25" />
        <span className="relative text-lg font-black tracking-[-0.12em]">OF</span>
      </div>
      <div className="space-y-0.5">
        <p className="text-[0.68rem] font-black uppercase tracking-[0.38em] text-blue-500">
          OmoFlow
        </p>
        <p className="text-xl font-black tracking-[-0.05em] text-slate-950">
          Events
        </p>
      </div>
    </div>
  );
}
