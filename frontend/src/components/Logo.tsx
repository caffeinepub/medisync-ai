interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

export default function Logo({ size = 'medium', showText = true }: LogoProps) {
  const imgSizes = {
    small: 'w-8 h-8',
    medium: 'w-10 h-10',
    large: 'w-20 h-20',
  };

  const textSizes = {
    small: 'text-sm font-bold',
    medium: 'text-base font-bold',
    large: 'text-2xl font-bold',
  };

  return (
    <div className="flex items-center gap-2.5">
      <img
        src="/assets/generated/medisync-logo.dim_256x256.png"
        alt="MediSync AI"
        className={`${imgSizes[size]} object-contain`}
      />
      {showText && (
        <div className="flex flex-col leading-tight">
          <span className={`${textSizes[size]} font-display text-sidebar-foreground`}>MediSync</span>
          {size !== 'small' && (
            <span className="text-xs text-sidebar-primary font-medium tracking-wider uppercase">AI</span>
          )}
        </div>
      )}
    </div>
  );
}
