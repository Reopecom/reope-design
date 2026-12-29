import { useEffect, useId, useRef } from 'preact/hooks';
import { Button } from './Button';

export type InfoProps = {
  /** What the text is about. It names the button: "About Permissions". */
  about: string;
  /** The explanation, in words only: a link or a button in it could not be reached with the keyboard. */
  children: string;
};

/** An "i" button beside a word or a heading, for an explanation people may need once. The text shows on hover, on
 *  keyboard focus and on a tap. The pointer can move onto it, and Escape closes it and nothing else. */
export function Info({ about, children }: InfoProps) {
  const id = useId();
  const text = useRef<HTMLSpanElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const open = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = () => {
    clearTimeout(timer.current);
    if (open.current) return;
    open.current = true;
    text.current!.showPopover();
  };
  const hide = () => {
    clearTimeout(timer.current);
    if (!open.current) return;
    open.current = false;
    text.current!.hidePopover();
  };
  // Time to cross the gap to the text. Keyboard focus keeps it open.
  const leave = () => { timer.current = setTimeout(() => { if (!box.current!.querySelector('button:focus-visible')) hide(); }, 150); };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !open.current) return;
    e.preventDefault();
    e.stopPropagation();
    hide();
  };
  return (
    <span ref={box} class="info-tip" onMouseEnter={show} onMouseLeave={leave} onFocusIn={show} onFocusOut={hide} onKeyDown={onKeyDown}>
      <Button variant="subtle" icon="info" aria-label={`About ${about}`} aria-describedby={id} onClick={show} />
      <span ref={text} id={id} popover="manual" role="tooltip" class="info-text">{children}</span>
    </span>
  );
}
