"use client";

import { useState } from "react";
import { Award, ShieldCheck, X, Eye, Image as ImageIcon } from "lucide-react";
import { certificates, Certificate } from "@/data/certificates";
import Image from "next/image";

export default function Certificates() {
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [imageError, setImageError] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);

  const displayedCertificates = certificates.slice(0, visibleCount);
  const hasMore = visibleCount < certificates.length;

  const handleShowMore = () => {
    setVisibleCount(certificates.length);
  };

  return (
    <section id="certificates" aria-label="Certifications" className="scroll-mt-24">
      <div className="flex items-center gap-2 mb-6 border-b border-border pb-2">
        <Award size={24} className="text-fg" />
        <h2 className="text-lg font-normal text-fg">Certifications</h2>
        <span className="ml-2 bg-surface-hover text-fg text-xs px-2 py-1 rounded-pill border border-border select-none">
          {certificates.length}
        </span>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedCertificates.map((cert) => (
          <div
            key={cert.id}
            className="p-5 bg-surface border border-border rounded-md hover:border-fg-subtle transition-colors group flex flex-col h-full relative overflow-hidden"
          >

            <div className="mb-4 text-fg-muted group-hover:text-fg transition-colors select-none">
              <ShieldCheck size={32} />
            </div>

            <h3 className="font-semibold text-fg mb-1 line-clamp-2">
              {cert.name}
            </h3>

            <div className="text-sm text-fg-muted mb-6 flex-grow">
              {cert.issuer} • {cert.date}
            </div>

            <button
              suppressHydrationWarning
              onClick={() => {
                setSelectedCert(cert);
                setImageError(false);
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-fg hover:underline mt-auto w-max transition-colors select-none group/btn cursor-pointer"
            >
              show <Eye size={15} className="transition-colors" />
            </button>
          </div>
        ))}
      </div>

      {/* Stateful Show More / Show Less Buttons */}
      {hasMore ? (
        <div className="flex justify-center mt-8">
          <button
            suppressHydrationWarning
            onClick={handleShowMore}
            className="px-6 py-2 border border-border hover:border-fg-subtle hover:bg-surface-hover text-accent hover:text-accent text-xs font-semibold rounded-md transition-colors select-none cursor-pointer"
          >
            Show more
          </button>
        </div>
      ) : visibleCount > 6 ? (
        <div className="flex justify-center mt-8">
          <button
            suppressHydrationWarning
            onClick={() => setVisibleCount(6)}
            className="px-6 py-2 border border-border hover:border-fg-subtle hover:bg-surface-hover text-accent hover:text-accent text-xs font-semibold rounded-md transition-colors select-none cursor-pointer"
          >
            Show less
          </button>
        </div>
      ) : null}

      {/* Certificate dialog */}
      {selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Overlay */}
          <div
            onClick={() => setSelectedCert(null)}
            className="fixed inset-0 bg-canvas/80"
          />

          {/* Modal Box */}
          <div
            className="relative w-full max-w-4xl bg-surface border border-border rounded-md overflow-hidden z-10 flex flex-col h-[85vh]"
          >
            {/* Header Panel */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-surface select-none">
              <div>
                <h3 className="font-semibold text-base text-fg pr-4 line-clamp-1">
                  {selectedCert.name}
                </h3>
                <p className="text-xs text-fg-muted mt-0.5">
                  {selectedCert.issuer} • Issued {selectedCert.date}
                </p>
              </div>
              <button
                suppressHydrationWarning
                onClick={() => setSelectedCert(null)}
                className="p-1.5 text-fg-muted hover:text-fg hover:bg-surface-hover rounded-md transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            {/* Certificate Viewer Frame */}
            <div className="flex-1 overflow-y-auto p-4 flex items-center justify-center bg-canvas">
              {imageError ? (
                /* Developer-friendly placeholder when image is missing */
                <div className="flex flex-col items-center justify-center text-center p-8 max-w-md select-none">
                  <div className="w-16 h-16 rounded-pill bg-canvas border border-danger/30 flex items-center justify-center mb-4 text-danger">
                    <ImageIcon size={28} />
                  </div>
                  <h4 className="text-sm font-semibold text-danger mb-2">Certificate File Not Found</h4>
                  <p className="text-xs text-fg-muted mb-4">
                    Please upload your certificate file/asset to the following path in your project folder:
                  </p>
                  <code className="px-3 py-2 bg-canvas border border-border rounded-md text-xs text-accent break-all font-mono">
                    public{selectedCert.imagePath}
                  </code>
                </div>
              ) : selectedCert.imagePath.toLowerCase().endsWith(".pdf") ? (
                /* High-fidelity PDF rendering via native iframe */
                <div className="w-full h-full">
                  <iframe
                    src={selectedCert.imagePath}
                    title={`${selectedCert.name} credential`}
                    className="w-full h-full rounded-md border border-border bg-canvas overflow-hidden"
                  />
                </div>
              ) : (
                /* High-fidelity Image rendering */
                <div className="relative w-full h-full flex items-center justify-center">
                  <Image
                    src={selectedCert.imagePath}
                    alt={`${selectedCert.name} credential`}
                    onError={() => setImageError(true)}
                    width={800}
                    height={500}
                    className="max-w-full max-h-[70vh] object-contain rounded-md border border-border select-none pointer-events-none"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
