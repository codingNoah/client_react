import { Lock } from "lucide-react";
export function PropertyThreads() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border p-6">
      <div className="text-foreground it]ems-center flex gap-2 text-base font-semibold tracking-tight">
        <span>Property Threads</span>
        <Lock className="text-muted-foreground h-4 w-4" />
      </div>
      <div className="divide-border flex flex-col divide-y rounded-lg">
        {[
          {
            title: "Bob, Samantha & Maria",
            message: "I want to buy..",
            time: "Today, 9.52pm",
            avatars: [
              "https://i.pravatar.cc/100?img=21",
              "https://i.pravatar.cc/100?img=22",
            ],
          },
          {
            title: "Bob, Samantha & Maria",
            message: "Hey! Any update, i am still waiting who...",
            time: "Today, 9.52pm",
            avatars: [
              "https://i.pravatar.cc/100?img=23",
              "https://i.pravatar.cc/100?img=24",
            ],
          },
          {
            title: "Bob, Smith, Maria and 2 others",
            message: "How are you doing guys?",
            time: "Today, 9.52pm",
            avatars: [
              "https://i.pravatar.cc/100?img=25",
              "https://i.pravatar.cc/100?img=26",
              "+2",
            ],
          },
        ].map((t, idx) => (
          <div
            key={idx}
            className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
          >
            {/* Avatar Group */}
            <div className="bg-muted flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl">
              <div className="flex -space-x-3">
                {t.avatars.map((a, i) => (
                  <div
                    key={i}
                    className="border-background bg-background h-10 w-10 overflow-hidden rounded-full border-2"
                  >
                    {a.startsWith("http") ? (
                      <img
                        src={a}
                        alt="participant"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="text-foreground/70 flex h-full w-full items-center justify-center text-xs font-semibold">
                        {a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            {/* Thread Content */}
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
