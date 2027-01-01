// Octicons has no icons for these sites. Paths from Simple Icons (CC0), drawn like an Octicon.

interface BrandIconProps {
  size?: number;
  className?: string;
}

function BrandIcon({ size = 16, className, path }: BrandIconProps & { path: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d={path} />
    </svg>
  );
}

export const LinkedInIcon = (props: BrandIconProps) => (
  <BrandIcon
    {...props}
    path="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
  />
);

/** The "k" of the Simple Icons wordmark, which can't be read at 16px. The stroke gives it the weight of the others. */
export const KaggleIcon = ({ size = 16, className }: BrandIconProps) => (
  <svg
    aria-hidden
    width={size}
    height={size}
    viewBox="-0.9 7.125 7.4 7.4"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth={0.35}
    className={className}
  >
    <path d="M.1025 7.3475c-.0681 0-.1022.0341-.1022.102v6.752c0 .0681.034.1022.1022.1022h.7049c.068 0 .1022-.034.1022-.1023v-1.481l.4187-.3985 1.5016 1.91c.041.0477.0884.0716.143.0716h.9091c.0476 0 .0748-.0135.0817-.0407.0135-.041.0066-.075-.0206-.1023l-1.9816-2.4618 1.9002-1.8384c.0204-.0205.0237-.051.01-.092-.0137-.0339-.0408-.051-.0816-.051h-.9398c-.0477 0-.0953.024-.143.0716L.9096 11.607V7.4496c0-.0679-.0342-.102-.1022-.102z" />
  </svg>
);
