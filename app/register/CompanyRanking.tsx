"use client";

import { useRef, useState, PointerEvent as ReactPointerEvent } from "react";
import { ChevronUp, ChevronDown, GripVertical, MapPin } from "lucide-react";
import { EXPERTISE_FIELDS, companyById } from "@/lib/companies";

type Props = {
  order: string[];
  onChange: (next: string[]) => void;
  ar: boolean;
};

const GAP = 10;

/**
 * Rank the companies by dragging (mouse anywhere on the row, touch on the grip), with the arrow buttons, or by picking a number.
 * Pointer events work the same on desktop and phones, unlike the browser's built-in drag and drop.
 */
export default function CompanyRanking({ order, onChange, ar }: Props) {
  const lang = ar ? "ar" : "en";
  const label = (id: string) => companyById(id)?.name[lang] ?? id;
  const [dragging, setDragging] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [moved, setMoved] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const rows = useRef(new Map<string, HTMLLIElement>());
  const startY = useRef(0);
  const orderRef = useRef(order);
  orderRef.current = order;

  const announce = (id: string, position: number) =>
    setAnnouncement(ar ? `${label(id)} في المركز ${position}` : `${label(id)} is now number ${position}`);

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
    if ((event.target as HTMLElement).closest("button[data-arrow], select")) return;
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
              className={`relative rounded-2xl border bg-white p-2.5 sm:p-3 select-none sm:cursor-grab ${
                active
                  ? "z-10 border-[#F24E24] shadow-[0_18px_40px_-12px_rgba(242,78,36,0.45)] sm:cursor-grabbing"
                  : `transition-[box-shadow,border-color,background-color] duration-200 ${
                      moved === company ? "border-[#F24E24] bg-[#fff4f0]" : "border-black/10 hover:border-black/30"
                    }`
              }`}
            >
              <div className="flex items-center gap-2 sm:gap-3">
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
              <select
                value={index}
                onChange={event => move(index, Number(event.target.value))}
                aria-label={ar ? `ترتيب ${label(company)}` : `Position of ${label(company)}`}
                className={`h-9 w-9 shrink-0 cursor-pointer appearance-none rounded-full border-0 p-0 text-center text-sm font-bold text-white [text-align-last:center] ${
                  top ? "bg-[#F24E24]" : "bg-black"
                }`}
                style={{ backgroundImage: "none", padding: 0 }}
              >
                {order.map((_, position) => (
                  <option key={position} value={position} className="bg-white text-black">
                    {position + 1}
                  </option>
                ))}
              </select>
              <span className="min-w-0 flex-1 text-start text-[15px] sm:text-base font-semibold leading-snug text-black line-clamp-2 break-words">
                <bdi>{label(company)}</bdi>
              </span>
              <span className="flex shrink-0 gap-1 sm:gap-1.5">
                <button
                  type="button"
                  data-arrow
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                  className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-black/15 bg-white text-black transition-colors hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-25"
                  aria-label={ar ? `ارفع ${label(company)}` : `Move ${label(company)} up`}
                >
                  <ChevronUp className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  data-arrow
                  disabled={index === order.length - 1}
                  onClick={() => move(index, index + 1)}
                  className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-black/15 bg-white text-black transition-colors hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-25"
                  aria-label={ar ? `نزّل ${label(company)}` : `Move ${label(company)} down`}
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
              </span>
              </div>
              <div className="px-2 pb-1 pt-2 text-start sm:ps-10">
                {companyById(company)?.brief && <p className="text-sm leading-relaxed text-gray-600">{companyById(company)?.brief?.[lang]}</p>}
                <p className="mt-1.5 flex items-center gap-1 text-sm font-semibold text-gray-700">
                  {companyById(company)?.city && <MapPin className="h-4 w-4 shrink-0 text-[#F24E24]" aria-hidden="true" />}
                  {companyById(company)?.city?.[lang]}
                {/* eslint-disable-next-line @next/next/no-img-element -- tiny files that need no resizing */}
                <img
                  src={`/companies/${company}.webp`}
                  alt=""
                  draggable={false}
                  style={{ filter: "none" }}
                  className="pointer-events-none ms-auto h-8 w-20 shrink-0 object-contain"
                />
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-gray-700">
                  {companyById(company)?.fields.map(field => (
                    <bdi key={field} className="rounded-full bg-gray-100 px-2.5 py-1">
                      {EXPERTISE_FIELDS[field][lang]}
                    </bdi>
                  ))}
                  {companyById(company)?.alsoWants?.map(field => (
                    <bdi key={field.en} className="rounded-full bg-gray-100 px-2.5 py-1">
                      {field[lang]}
                    </bdi>
                  ))}
                </p>
              </div>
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
