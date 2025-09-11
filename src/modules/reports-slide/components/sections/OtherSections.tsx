import React from 'react'
import { Button } from "@/components/ui/button"
import { Zap, User } from "lucide-react"

export function UnderwritingsSection() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">Financial analysis and calculations</p>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Cap Rate:</span>
          <span className="font-medium">8.5%</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Cash Flow:</span>
          <span className="font-medium">$425/month</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">ROI:</span>
          <span className="font-medium">12.3%</span>
        </div>
      </div>
    </div>
  )
}

export function CustomBlocksSection() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">Custom content blocks and templates</p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm">
          Text Block
        </Button>
        <Button variant="outline" size="sm">
          Image Block
        </Button>
        <Button variant="outline" size="sm">
          Chart Block
        </Button>
        <Button variant="outline" size="sm">
          Table Block
        </Button>
      </div>
    </div>
  )
}

export function LogoSection() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">Company logo and branding</p>
      <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
        <Zap className="h-12 w-12 text-gray-400" />
      </div>
      <Button variant="outline" size="sm" className="w-full bg-transparent">
        Upload Logo
      </Button>
    </div>
  )
}

export function SignatureSection() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">Digital signature settings</p>
      <div className="p-3 bg-gray-50 rounded-lg">
        <div className="text-sm font-medium">Frederik Johansson</div>
        <div className="text-xs text-gray-600">Licensed Real Estate Agent</div>
        <div className="text-xs text-gray-600">License #: RE123456</div>
      </div>
      <Button variant="outline" size="sm" className="w-full bg-transparent">
        Edit Signature
      </Button>
    </div>
  )
}

export function ProfileSection() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">Agent profile information</p>
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-gray-500" />
          </div>
          <div>
            <div className="text-sm font-medium">Frederik Johansson</div>
            <div className="text-xs text-gray-600">Real Estate Agent</div>
          </div>
        </div>
        <div className="text-xs text-gray-600">
          <div>Phone: (907) 555-0101</div>
          <div>Email: rrian@yandex.ru</div>
        </div>
      </div>
    </div>
  )
}
