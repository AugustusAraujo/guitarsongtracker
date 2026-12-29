import Link from "next/link";
import { ExternalLink, Music2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DIFFICULTIES, STATUS_LABELS, type Song } from "@/lib/types";

const STATUS_BADGE_CLASS: Record<Song["status"], string> = {
  para_aprender: "bg-muted text-muted-foreground",
  aprendendo: "bg-blue-100 text-blue-800",
  parcialmente_aprendida: "bg-amber-100 text-amber-800",
  aprendida: "bg-emerald-100 text-emerald-800",
};

export function SongCard({ song }: { song: Song }) {
  return (
    <Link href={`/songs/${song.id}`} className="group">
      <Card className="h-full transition-shadow group-hover:shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Music2 className="size-4 shrink-0 text-primary" />
            <span className="truncate">{song.title}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline">{DIFFICULTIES[song.difficulty]}</Badge>
            <Badge className={STATUS_BADGE_CLASS[song.status]}>
              {STATUS_LABELS[song.status]}
            </Badge>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Atualizada em{" "}
              {new Date(song.updated_at * 1000).toLocaleDateString("pt-BR")}
            </span>
            {song.tab_url ? (
              <span className="flex items-center gap-1">
                <ExternalLink className="size-3" /> Tab
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
