"use client";

import { useRef, useState, PointerEvent as ReactPointerEvent } from "react";
import { ChevronUp, ChevronDown, GripVertical } from "lucide-react";

type Props = {
  order: string[];
  onChange: (next: string[]) => void;
  ar: boolean;
};

const GAP = 10;

/**
 * Rank the companies by dragging (mouse anywhere on the row, touch on the grip) or with the arrow buttons.
 * Pointer events work the same on desktop and phones, unlike the browser's built-in drag and drop.
 */
export default function CompanyRanking({ order, onChange, ar }: Props) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [moved, setMoved] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const rows = useRef(new Map<string, HTMLLIElement>());
  const startY = useRef(0);
  const orderRef = useRef(order);
  orderRef.current = order;

  const announce = (name: string, position: number) =>
    setAnnouncement(ar ? `${name} في المركز ${position}` : `${name} is now number ${position}`);

  const move = (index: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    const [item] = next.splice(index, 1);
    next.splice(to, 0, item);
    onChange(next);
    setMoved(item);
    announce(item, to + 1);
    window.setTimeout(() => setMoved(current => (current === item ? null : current)), 450);
  };

  const begin = (event: ReactPointerEvent<HTMLElement>, name: string, fromGrip: boolean) => {
    if (event.button !== 0) return;
    // On touch screens only the grip starts a drag, so the rest of the row still scrolls the page.
    if (event.pointerType !== "mouse" && !fromGrip) return;
    if ((event.target as HTMLElement).closest("button[data-arrow]")) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    startY.current = event.clientY;
    setDragging(name);
    setOffset(0);
  };

  const drag = (event: ReactPointerEvent<HTMLElement>, name: string) => {
    if (dragging !== name) return;
    const current = orderRef.current;
    let index = current.indexOf(name);
    let dy = event.clientY - startY.current;
    let next = current;
    // Swap with a neighbour once the row has travelled past half of it. Only in the direction of travel, at most once per row.
    const direction = Math.sign(dy);
    for (let guard = 0; guard < current.length && direction !== 0 && Math.sign(dy) === direction; guard++) {
      const neighbour = dy > 0 ? next[index + 1] : next[index - 1];
      const element = neighbour ? rows.current.get(neighbour) : undefined;
      if (!element) break;
      const step = element.offsetHeight + GAP;
      if (Math.abs(dy) < step / 2) break;
      next = [...next];
      const to = dy > 0 ? index + 1 : index - 1;
      next.splice(index, 1);
      next.splice(to, 0, name);
      startY.current += dy > 0 ? step : -step;
      dy = event.clientY - startY.current;
      index = to;
    }
    if (next !== current) {
      orderRef.current = next;
      onChange(next);
    }
    setOffset(dy);
  };

  const end = (name: string) => {
    if (dragging !== name) return;
    setDragging(null);
    setOffset(0);
    announce(name, orderRef.current.indexOf(name) + 1);
  };

  return (
    <>
      <ol className="space-y-[10px]" aria-label={ar ? "ترتيب الشركات" : "Company ranking"}>
        {order.map((company, index) => {
          const active = dragging === company;
          const top = index < 3;
          return (
            <li
              key={company}
              ref={element => {
                if (element) rows.current.set(company, element);
                else rows.current.delete(company);
              }}
              onPointerDown={event => begin(event, company, false)}
              onPointerMove={event => drag(event, company)}
              onPointerUp={() => end(company)}
              onPointerCancel={() => end(company)}
              style={active ? { transform: `translateY(${offset}px)` } : undefined}
              className={`relative flex items-center gap-2 sm:gap-3 rounded-2xl border bg-white p-2.5 sm:p-3 select-none sm:cursor-grab ${
                active
                  ? "z-10 border-[#F24E24] shadow-[0_18px_40px_-12px_rgba(242,78,36,0.45)] sm:cursor-grabbing"
                  : `transition-[box-shadow,border-color,background-color] duration-200 ${
                      moved === company ? "border-[#F24E24] bg-[#fff4f0]" : "border-black/10 hover:border-black/30"
                    }`
              }`}
            >
              <span
                onPointerDown={event => {
                  event.stopPropagation();
                  begin(event, company, true);
                }}
                onPointerMove={event => drag(event, company)}
                onPointerUp={() => end(company)}
                onPointerCancel={() => end(company)}
                className="flex h-11 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-black/35 hover:text-black active:cursor-grabbing"
                aria-hidden="true"
              >
                <GripVertical className="h-5 w-5" />
              </span>
              <span
                className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  top ? "bg-[#F24E24] text-white" : "bg-black text-white"
                }`}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 text-start text-[15px] sm:text-base font-semibold leading-snug text-black line-clamp-2 break-words">
                <bdi>{company}</bdi>
              </span>
              <span className="flex shrink-0 gap-1 sm:gap-1.5">
                <button
                  type="button"
                  data-arrow
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                  className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-black/15 bg-white text-black transition-colors hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-25"
                  aria-label={ar ? `ارفع ${company}` : `Move ${company} up`}
                >
                  <ChevronUp className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  data-arrow
                  disabled={index === order.length - 1}
                  onClick={() => move(index, index + 1)}
                  className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-black/15 bg-white text-black transition-colors hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-25"
                  aria-label={ar ? `نزّل ${company}` : `Move ${company} down`}
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}
