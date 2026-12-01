import React from "react";

interface QuoteComponentProps {
  cite?: string;
  subcite?: string;
  url?: string;
  children?: React.ReactNode;
}

const QuoteComponent = ({
  cite,
  subcite,
  url,
  children,
}: QuoteComponentProps) => {
  return (
    <div className="not-prose relative mx-auto my-8 max-w-4xl break-inside-avoid-page">
      {/* Main quote container */}
      <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-neutral-100/80 via-neutral-50/60 to-neutral-100/40 p-8 shadow-sm backdrop-blur-xl">
        {/* Subtle inner glow */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-neutral-50/30 via-transparent to-neutral-50/20" />

        {/* Large opening quote mark */}
        <div className="absolute top-4 left-6 font-serif text-6xl leading-none text-neutral-300/60 select-none">
          &ldquo;
        </div>

        {/* Quote content with proper spacing */}
        <div className="relative mr-4 ml-8">
          <blockquote className="text-ink-glass text-base leading-relaxed font-medium tracking-wide">
            {children}
          </blockquote>

          {/* Closing quote mark */}
          <div className="ml-1 inline font-serif text-2xl text-neutral-300/60 select-none">
            &rdquo;
          </div>
        </div>

        {/* Citation section */}
        {cite && (
          <div className="border-rule/50 relative mt-6 ml-8 border-l-2 pl-4">
            {url ? (
              <a
                href={url}
                className="group block transition-all duration-200 hover:translate-x-1"
                target="_blank"
                rel="noopener noreferrer">
                <div className="text-ink-subtle group-hover:text-ink-glass text-sm font-semibold transition-colors">
                  — {cite}
                </div>
                {subcite && (
                  <div className="text-ink-muted group-hover:text-ink-subtle mt-0.5 text-sm transition-colors">
                    {subcite}
                  </div>
                )}
              </a>
            ) : (
              <div>
                <div className="text-ink-subtle text-sm font-semibold">
                  — {cite}
                </div>
                {subcite && (
                  <div className="text-ink-muted mt-0.5 text-sm">
                    {subcite}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Decorative elements */}
        <div className="absolute right-4 bottom-4 h-16 w-16 rounded-full bg-gradient-to-br from-neutral-400/40 to-neutral-100/40 blur-xl" />
        <div className="absolute bottom-8 left-4 h-12 w-12 rounded-full bg-gradient-to-br from-neutral-400/30 to-neutral-100/30 blur-lg" />
      </div>
    </div>
  );
};

export default QuoteComponent;
