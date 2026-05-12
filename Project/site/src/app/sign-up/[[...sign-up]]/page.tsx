import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#0a1a0f] flex items-center justify-center">
      <SignUp />
    </div>
  )
}
