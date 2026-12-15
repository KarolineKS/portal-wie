"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "./cn";

export type SelectOption = { value: string; label: string; hint?: string };

type Props = {
  name: string;
  options: SelectOption[];
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  id?: string;
  /** Rótulo acessível quando não há `<label htmlFor>` visível. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  invalid?: boolean;
  className?: string;
  /** Chamado ao escolher. Devolva `false` para desfazer a escolha (ex.: confirmação negada). */
  onChange?: (value: string, input: HTMLInputElement) => boolean | void;
};

/**
 * Lista suspensa própria, no padrão "listbox" do WAI-ARIA.
 * O valor vai num `<input type="hidden">`, então funciona em qualquer `<form>` e Server Action.
 * Teclado: setas, Home/End, Enter/Espaço para escolher, Esc para fechar, letras para pular.
 */
export function Select({
  name,
  options,
  defaultValue,
  placeholder = "Escolha",
  required,
  id: idProp,
  invalid,
  className,
  onChange,
  ...aria
}: Props) {
  const auto = useId();
  const id = idProp ?? `select-${auto}`;
  const listId = `${id}-list`;
  const [value, setValue] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  // Posição fixa na tela: a lista não é cortada por containers com overflow escondido.
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number }>();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const selected = options.find((o) => o.value === value);

  // Fecha ao clicar fora.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Volta ao valor inicial quando o formulário é limpo (form.reset()).
  useEffect(() => {
    const form = hidden.current?.form;
    if (!form) return;
    const onReset = () => setValue(defaultValue ?? "");
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [defaultValue]);

  const openList = () => {
    const i = options.findIndex((o) => o.value === value);
    setActive(i >= 0 ? i : 0);
    const r = button.current?.getBoundingClientRect();
    if (r) {
      // Abre para cima quando não cabe embaixo.
      const below = window.innerHeight - r.bottom;
      setPos(
        below < 272 && r.top > below
          ? { left: r.left, width: r.width, bottom: window.innerHeight - r.top + 4 }
          : { left: r.left, width: r.width, top: r.bottom + 4 },
      );
    }
    setOpen(true);
  };

  // Rolar ou redimensionar com a lista aberta: fecha, como o select nativo.
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.type === "scroll" && root.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    const previous = value;
    setOpen(false);
    button.current?.focus();
    if (option.value === previous) return;
    setValue(option.value);
    if (hidden.current) hidden.current.value = option.value;
    if (onChange && hidden.current && onChange(option.value, hidden.current) === false) {
      setValue(previous);
      hidden.current.value = previous;
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => Math.min(options.length - 1, i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => Math.max(0, i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        if (e.key.length === 1) {
          const now = Date.now();
          const t = typed.current;
          t.text = now - t.at < 600 ? t.text + e.key.toLowerCase() : e.key.toLowerCase();
          t.at = now;
          const i = options.findIndex((o) => o.label.toLowerCase().startsWith(t.text));
          if (i >= 0) setActive(i);
        }
    }
  };

  return (
    <div ref={root} className={cn("relative", className)}>
      <input
        ref={hidden}
        type="hidden"
        name={name}
        value={value}
        // O navegador não valida campos ocultos; a Server Action valida o valor.
      />
      <button
        ref={button}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        {...aria}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm transition-colors",
          "focus:border-violet focus:ring-3 focus:ring-violet/15 focus:outline-none",
          invalid ? "border-danger" : "border-line-strong hover:border-ink-faint",
        )}
      >
        <span className={cn("min-w-0 flex-1 truncate", !selected && "text-ink-faint")}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-ink-faint transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={id}
          style={pos ? { position: "fixed", ...pos } : undefined}
          className="z-50 max-h-64 min-w-48 overflow-auto rounded-lg border border-line bg-white p-1 shadow-[0_8px_24px_-8px_rgb(27_30_92/0.18)]"
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={o.value === value}
              onPointerEnter={() => setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              className={cn(
                "flex cursor-pointer items-start gap-2 rounded-md px-2.5 py-2 text-sm",
                i === active && "bg-mist",
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate">{o.label}</span>
                {o.hint && <span className="block text-xs text-ink-soft">{o.hint}</span>}
              </span>
              {o.value === value && (
                <Check className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
