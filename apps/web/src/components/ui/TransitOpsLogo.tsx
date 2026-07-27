import { motion, useReducedMotion } from "framer-motion";

interface TransitOpsLogoProps {
  isDark?: boolean;
  className?: string;
  showSubtitle?: boolean;
  showFrame?: boolean;
  iconClassName?: string;
  imageScaleClassName?: string;
}

const TransitOpsLogo = ({
  isDark = false,
  className = "",
  showSubtitle = true,
}: TransitOpsLogoProps) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={`flex min-w-0 items-center gap-2 sm:gap-3 ${className}`}
      aria-label="RuralSpark logo"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
      style={{ willChange: "transform" }}
    >

      <div className="hidden min-w-0 leading-tight sm:block">
        <h1 className="truncate text-base font-extrabold tracking-tight sm:text-xl lg:text-2xl">
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: "linear-gradient(135deg, #1E40AF 0%, #3bf651 100%)" }}
          >
            Transit
          </span>
          <span
            className="bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(249,115,22,0.28)]"
            style={{ backgroundImage: "linear-gradient(135deg, #16f9d7 0%, #3db69e 100%)" }}
          >
            Ops
          </span>
        </h1>
        {showSubtitle && (
          <span
            className={`hidden text-[10px] font-semibold tracking-wide min-[420px]:block sm:text-xs ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          >
            Smart Transport Manager
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default TransitOpsLogo;