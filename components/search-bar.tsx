"use client";

import { useRef } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DIFFICULTIES, SONG_STATUSES, STATUS_LABELS } from "@/lib/types";

export function SearchBar({
  q,
  status,
  difficulty,
}: {
  q: string;
  status: string;
  difficulty: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  function submit() {
    formRef.current?.requestSubmit();
  }

  function clear() {
    formRef.current?.reset();
    formRef.current?.requestSubmit();
  }

  const hasFilters = q !== "" || status !== "" || difficulty !== "";

  return (
    <form
      ref={formRef}
      action="/"
      method="get"
      className="flex flex-wrap items-center gap-2"
    >
      <div className="relative flex-1 basis-56">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input
          name="q"
          defaultValue={q}
          placeholder="Buscar por título..."
          className="pl-8"
        />
      </div>

      <input type="hidden" name="page" value="1" />

      <Select
        name="status"
        defaultValue={status || "all"}
        onValueChange={() => {
          submit();
        }}
      >
        <SelectTrigger className="w-44">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os status</SelectItem>
          {SONG_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        name="difficulty"
        defaultValue={difficulty || "all"}
        onValueChange={() => {
          submit();
        }}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Dificuldade" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toda dificuldade</SelectItem>
          {DIFFICULTIES.map((d, i) => (
            <SelectItem key={d} value={String(i)}>
              {d}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button type="submit" variant="secondary">
        Filtrar
      </Button>

      {hasFilters ? (
        <Button type="button" variant="ghost" onClick={clear}>
          <X className="size-4" /> Limpar
        </Button>
      ) : null}
    </form>
  );
}
