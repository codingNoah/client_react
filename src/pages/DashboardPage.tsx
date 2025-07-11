import { EnhancedInput } from "@/components/shared/EnhancedInput"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { MapPin, Search, User, Home } from "lucide-react"
import Logo from "@/assets/rei_icon.svg"

function DashboardPage() {

  const LogoImg = () => <img src={Logo} alt="Home Dispo Logo" className="w-36 h-12 " />

  return (
    <Card className="w-full h-full flex items-center justify-center bg-card">

      Dashboard
    </Card>

  )
}

export default DashboardPage