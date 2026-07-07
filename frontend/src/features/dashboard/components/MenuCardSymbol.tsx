import { resolveModuleCardSymbol } from '../utils/moduleCardSymbol';

type Props = {
  name: string;
  path: string;
  rootName?: string;
  brandColor: string;
};

export default function MenuCardSymbol({ name, path, rootName, brandColor }: Props) {
  const Icon = resolveModuleCardSymbol(name, path, rootName);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -bottom-2 -right-2 opacity-[0.09] group-hover:opacity-[0.16] transition-opacity duration-300"
      style={{ color: brandColor }}
    >
      <Icon className="w-[4.5rem] h-[4.5rem]" strokeWidth={1.15} />
    </div>
  );
}
