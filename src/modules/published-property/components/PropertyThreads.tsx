import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

type AvatarGroupProps = { avatars: string[] };

function AvatarCircle({ src, label }: { src?: string; label?: string }) {
  return (
    <div className="border-background bg-background text-foreground/70 relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 text-xs font-semibold">
      {src ? (
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          draggable={false}
        />
      ) : (
        label
      )}
    </div>
  );
}

function AvatarGroup({ avatars }: AvatarGroupProps) {
  const count = avatars.length;

  // 0 / 1 fallback
  if (count <= 1) {
    return (
      <div className="bg-muted flex h-[4.5rem] w-20 items-center justify-center rounded-xl">
        {count === 1 && <AvatarCircle src={avatars[0]} />}
      </div>
    );
  }

  // Exactly 2
  if (count === 2) {
    return (
      <div className="bg-muted flex h-[4.5rem] w-20 items-center justify-center rounded-xl">
        <div className="flex -space-x-3">
          {avatars.map((a, i) => (
            <AvatarCircle key={i} src={a} />
          ))}
        </div>
      </div>
    );
  }

  // Exactly 3 (two on top, one centered bottom)
  if (count === 3) {
    return (
      <div className="bg-muted relative h-[4.5rem] w-20 rounded-xl">
        <div className="absolute top-1 left-1">
          <AvatarCircle src={avatars[0]} />
        </div>
        <div className="absolute top-1 left-8">
          <AvatarCircle src={avatars[1]} />
        </div>
        <div className="absolute bottom-2 left-4">
          <AvatarCircle src={avatars[2]} />
        </div>
      </div>
    );
  }

  // 4 or more (2x2 grid; last cell shows +N if overflow)
  const visible = avatars.slice(0, 3);
  const extra = count - 3;
  return (
    <div className="bg-muted grid h-[4.5rem] w-20 grid-cols-2 grid-rows-2 gap-1 rounded-xl p-1">
      {visible.slice(0, 2).map((a, i) => (
        <div className={cn({ "-ml-2": i === 1 })} key={i}>
          <AvatarCircle key={i} src={a} />
        </div>
      ))}
      <div className="-mt-3">
        <AvatarCircle src={visible[2]} />
      </div>
      <div className="-mt-3 -ml-2">
        <AvatarCircle
          label={extra > 0 ? `+${extra}` : undefined}
          src={extra > 0 ? undefined : avatars[3]}
        />
      </div>
    </div>
  );
}

export function PropertyThreads() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border p-6">
      <div className="text-foreground flex items-center gap-2 text-base font-semibold tracking-tight">
        <span>Property Threads</span>
        <Lock className="text-muted-foreground h-4 w-4" />
      </div>
      <div className="divide-border flex flex-col divide-y rounded-lg">
        {[
          {
            title: "Bob, Samantha",
            message: "I want to buy..",
            time: "Today, 9.52pm",
            avatars: [
              "https://i.pravatar.cc/100?img=21",
              "https://i.pravatar.cc/100?img=22",
            ],
          },
          {
            title: "Bob, Samantha & Maria",
            message: "Hey! Any update, i...",
            time: "Today, 9.52pm",
            avatars: [
              "https://i.pravatar.cc/100?img=23",
              "https://i.pravatar.cc/100?img=24",
              "https://i.pravatar.cc/100?img=25",
            ],
          },
          {
            title: "Bob, Smith, Maria and others",
            message: "How are you ?",
            time: "Today, 9.52pm",
            avatars: [
              "https://i.pravatar.cc/100?img=26",
              "https://i.pravatar.cc/100?img=27",
              "https://i.pravatar.cc/100?img=28",
              "https://i.pravatar.cc/100?img=29",
              "https://i.pravatar.cc/100?img=30",
              "https://i.pravatar.cc/100?img=31",
            ],
          },
        ].map((t, idx) => (
          <div
            key={idx}
            className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
          >
            <AvatarGroup avatars={t.avatars} />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-foreground truncate text-sm font-semibold tracking-tight">
                {t.title}
              </span>
              <span className="text-muted-foreground truncate text-sm">
                {t.message}
              </span>
            </div>
            <div className="text-muted-foreground ml-auto flex flex-col items-end text-xs">
              <span>{t.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
