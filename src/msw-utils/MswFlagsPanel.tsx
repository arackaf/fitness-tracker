import { useCallback, useEffect, useState } from "react";

import { X } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { MSW_ERROR_FLAGS, mswErrorFlags, type MswErrorFlag } from "./error-flags";

const SECRET_SEQUENCE = ["KeyM", "KeyS", "KeyW"];
const SEQUENCE_WINDOW_MS = 5000;

// Calls onComplete when the user holds Option (Alt) and types M, S, W within the time window
function useSecretSequence(onComplete: () => void) {
  useEffect(() => {
    let progress = 0;
    let startedAt = 0;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) {
        progress = 0;
        return;
      }

      const now = Date.now();
      if (progress > 0 && now - startedAt > SEQUENCE_WINDOW_MS) {
        progress = 0;
      }

      if (event.code === SECRET_SEQUENCE[progress]) {
        event.preventDefault();
        if (progress === 0) {
          startedAt = now;
        }
        progress++;
        if (progress === SECRET_SEQUENCE.length) {
          progress = 0;
          onComplete();
        }
      } else if (!event.code.startsWith("Alt")) {
        // Wrong key: restart, letting this key begin a fresh sequence
        progress = event.code === SECRET_SEQUENCE[0] ? 1 : 0;
        startedAt = now;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onComplete]);
}

const flags = Object.values(MSW_ERROR_FLAGS);

export function MswFlagsPanel() {
  const [open, setOpen] = useState(false);
  // Local copy for rendering; mswErrorFlags stays the source of truth the handlers read
  const [checked, setChecked] = useState<Partial<Record<MswErrorFlag, true>>>({});

  const show = useCallback(() => {
    setOpen(true);
    // Pick up any flags changed from the devtools console since it was last shown
    setChecked({ ...mswErrorFlags });
  }, []);

  useSecretSequence(show);

  const setFlag = (flag: MswErrorFlag, on: boolean) => {
    if (on) {
      mswErrorFlags[flag] = true;
    } else {
      delete mswErrorFlags[flag];
    }
    setChecked({ ...mswErrorFlags });
  };

  if (!open) {
    return null;
  }

  return (
    <div className="fixed right-[10px] bottom-[10px] z-50 flex flex-col gap-2 rounded-md border bg-card p-3 text-sm text-card-foreground shadow-lg">
      <div className="flex items-center justify-between gap-4">
        <div className="font-medium">MSW error flags</div>
        {/* Closing only hides the panel; flags keep their values */}
        <button
          type="button"
          aria-label="Close MSW flags panel"
          className="rounded-sm text-muted-foreground hover:text-foreground"
          onClick={() => setOpen(false)}
        >
          <X className="size-4" />
        </button>
      </div>
      {flags.map(flag => (
        <label key={flag} className="flex cursor-pointer items-center gap-2">
          <Checkbox checked={checked[flag] === true} onCheckedChange={value => setFlag(flag, value === true)} />
          {flag}
        </label>
      ))}
    </div>
  );
}
