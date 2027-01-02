import { MortarBoardIcon, VerifiedIcon } from "@primer/octicons-react";
import Link from "@/components/ui/Link";
import { certificates } from "@/data/certificates";

/** The certificates marked `featured`. Links go to the issuer's confirmation where there is one. */
export default function Certifications() {
  return (
    <div className="mt-4 text-xs text-fg-muted">
      <h3 className="font-semibold">Certifications</h3>
      <ul className="mt-2 grid gap-x-4 gap-y-2 lg:grid-cols-3">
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
                    {issuer}, {date}
                  </p>
                </div>
              </li>
            );
          })}
      </ul>
    </div>
  );
}
