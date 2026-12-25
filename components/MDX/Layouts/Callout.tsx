import Twemoji from "@/components/UI/Graphic/Twemoji";

interface CalloutProps {
  icon?: string;
  title?: string;
  children?: React.ReactNode;
}

const Callout = ({ icon, title, children }: CalloutProps) => {
  return (
    <div className="callout relative my-2 break-inside-avoid-page">
      {/* Icon background - outside the blurred container */}
      {icon && (
        <span className="absolute top-4 right-4 z-0 h-24 w-24 opacity-30">
          <Twemoji emoji={icon} />
        </span>
      )}

      {/* Glassy container */}
      <div className="glass-card z-10 rounded-2xl px-4 py-2 backdrop-blur-sm sm:px-8">
        {title && (
          <p className="not-prose my-1 font-sans text-base font-semibold md:text-lg">
            {title}
          </p>
        )}
        <div className="prose-sm md:prose relative z-10 max-w-none *:first:mt-0 *:last:mb-0">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Callout;
