const icons = {
  moxa: (
    <>
      <path d="M12 6c2.5-2-2-2 .5-5M9 9h6v7c0 1.4-6 1.4-6 0Z" />
      <path d="M9 13.5C5.5 14 3 15 3 17c0 2 4 3 9 3s9-1 9-3c0-2-2.5-3-6-3.5" />
    </>
  ),
  study: (
    <>
      <circle cx="10.5" cy="10.5" r="7.5" />
      <path d="M16 16l5 5M6.5 12l2.8-3 2.3 2 3-3" />
    </>
  ),
  books: (
    <path d="M12 6C9 4 6 4 2 4.5v14c4-.5 7-.5 10 1.5 3-2 6-2 10-1.5v-14C18 4 15 4 12 6v14" />
  ),
};

export default function ResourceDrawing({ kind }: { kind: keyof typeof icons }) {
  return (
    <svg
      className="resource-drawing"
      viewBox="0 0 24 24"
      width="32"
      height="32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[kind]}
    </svg>
  );
}
