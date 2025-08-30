import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "./theme-provider"

export default function ThemeToggle({ fullWidth = false }: { fullWidth?: boolean }) {
  const { theme, toggle } = useTheme()
  const isDark = theme === "dark"
  return (
    <Button
      type="button"
      variant="outline"
      className={fullWidth ? "w-full justify-start" : "justify-start"}
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
      {isDark ? "Light Mode" : "Dark Mode"}
    </Button>
  )
}
