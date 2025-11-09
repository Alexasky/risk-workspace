import { Building2, Settings, Bell, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRiskStore } from "@/lib/store"

export function WorkspaceHeader() {
  const asset = useRiskStore((state) => state.asset)

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <Building2 className="h-5 w-5 text-primary" />
        <div>
          <h1 className="text-sm font-semibold text-foreground">{asset.name}</h1>
          <p className="text-xs text-muted-foreground">
            {asset.type} • ${(asset.value / 1000000).toFixed(1)}M
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Bell className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <User className="h-4 w-4" />
        </Button>
      </div>
    </header>
  )
}
