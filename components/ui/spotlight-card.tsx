import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowUpRight, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CategorySpotlight } from '@/types/landing';

type SpotlightCardProps = {
  item: CategorySpotlight;
  favorite: boolean;
  onFavorite: (id: string) => void;
};

export function SpotlightCard({
  item,
  favorite,
  onFavorite,
}: SpotlightCardProps) {
  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="group section-card overflow-hidden rounded-[30px]"
    >
      <div className="relative h-full min-h-[250px] overflow-hidden rounded-[26px] m-2">
        <Image
          src={item.image}
          alt={item.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div
          className={cn(
            'absolute inset-0 bg-gradient-to-tr opacity-85',
            item.accent,
          )}
        />
        <button
          type="button"
          onClick={() => onFavorite(item.id)}
          aria-label={favorite ? 'Remove from favorites' : 'Save category'}
          className={cn(
            'absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-sm transition',
            favorite
              ? 'border-transparent bg-slate-950 text-white'
              : 'border-white/50 bg-white/20 text-white hover:bg-white/30',
          )}
        >
          <Heart className={cn('h-5 w-5', favorite && 'fill-current')} />
        </button>
        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <p className="mb-3 inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]">
            {item.gamesOrShows}
          </p>
          <h3 className="text-3xl font-black tracking-[-0.05em]">{item.title}</h3>
          <p className="mt-2 max-w-md text-sm text-white/88">{item.subcopy}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-950">
            Explore
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </motion.article>
  );
}
