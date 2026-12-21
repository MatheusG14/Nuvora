import type { ReactNode } from 'react';
import { HeadphoneIcon, MonitorIcon, HomeIcon, WatchIcon, GridIcon } from './Icons';

const ICONS: Record<string, ReactNode> = {
  Áudio: <HeadphoneIcon />,
  Setup: <MonitorIcon />,
  Casa: <HomeIcon />,
  Wearables: <WatchIcon />,
  Imagem: <GridIcon />,
};

export function CategoryIcon({ name }: { name: string }) {
  return <>{ICONS[name] ?? <GridIcon />}</>;
}
