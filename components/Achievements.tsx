import { MortarBoardIcon, VerifiedIcon } from "@primer/octicons-react";
import Link from "@/components/ui/Link";
import { certificates } from "@/data/certificates";

/** The certificates marked `featured`. Links go to the issuer's confirmation where there is one. */
export default function Achievements() {
  return (
    <section aria-label="Achievements" className="border-t border-border pt-4">
      <h2 className="text-sm font-semibold text-fg">Achievements</h2>
      <ul className="mt-2 space-y-2 text-xs text-fg-muted">
        {certificates
          .filter((certificate) => certificate.featured)
          .map(({ id, name, issuer, date, imagePath, verifyUrl }) => {
            const Icon = verifyUrl ? VerifiedIcon : MortarBoardIcon;
            return (
              <li key={id} className="flex items-start gap-2">
                <Icon size={16} className="shrink-0" />
                <div className="min-w-0">
                  <Link muted href={verifyUrl ?? encodeURI(imagePath)} target="_blank" prefetch={false}>
                    {name}
                  </Link>
                  <p>
                    {issuer}, <span className="font-mono">{date}</span>
                  </p>
                </div>
              </li>
            );
          })}
      </ul>
    </section>
  );
}
