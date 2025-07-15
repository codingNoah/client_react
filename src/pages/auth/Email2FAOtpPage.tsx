import { EmailOTP } from "@/modules/auth/email_otp"
import { useLocation } from "react-router";
import { useNavigate } from "react-router";
function Email2FAOtpPage() {
  const location = useLocation();
  const { email } = location.state || {};
  const navigate = useNavigate();
  return (
    <EmailOTP email={email} onGoBack={() => navigate(-1)} key={'key'}/>
  )
}

export default Email2FAOtpPage