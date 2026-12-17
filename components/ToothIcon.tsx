// lucide-react has no tooth glyph, so this one is drawn in the same 24px stroke style.
export default function ToothIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5.5C10.5 4.3 9 3.5 7.5 3.5 5 3.5 3.5 5.6 3.5 8.2c0 2 .8 3.300 1.400 4.800.6 1.600.7 3.500 1.100 5.200.3 1.400.8 2.300 1.700 2.300 1.500 0 1.400-2.200 2-4 .4-1.300 1.100-2 2.300-2s1.900.7 2.300 2c.6 1.800.5 4 2 4 .9 0 1.400-.9 1.700-2.300.4-1.700.5-3.600 1.100-5.200.6-1.500 1.400-2.800 1.400-4.800 0-2.600-1.500-4.700-4-4.700-1.500 0-3 .8-4.500 2Z" />
    </svg>
  );
}
