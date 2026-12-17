import { useEffect, useRef } from "react";

export default function WhatsNewModal({ isOpen, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="whats-new-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-[#895129]/20 bg-[#fefbea] p-6 text-[#4a2c16] shadow-xl backdrop:bg-[#2c1a0e]/50 sm:p-8"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-[#895129]">
        Photoboo v2
      </p>
      <h2 id="whats-new-title" className="mt-2 font-serif text-3xl font-bold">
        What's New
      </h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed marker:text-[#895129]">
        <li>A simpler flow from posing to saving your strip.</li>
        <li>More photo filters, effects, and strip designs.</li>
        <li>Optional countdown, shutter, and printing sounds.</li>
      </ul>
      <button
        type="button"
        onClick={onClose}
        className="mt-6 cursor-pointer rounded-full bg-[#895129] px-5 py-2.5 text-sm font-semibold text-[#fefbea] hover:bg-[#70401f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#895129]"
      >
        Got it
      </button>
    </dialog>
  );
}
