import { useState } from 'react'

import { motion, AnimatePresence } from 'motion/react'
import type { LucideIcon } from 'lucide-react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

export interface ExpandableTab {
  name: string
  value: string
  icon: LucideIcon
  content: React.ReactNode
}

interface ExpandableTabsProps {
  tabs: ExpandableTab[]
  defaultValue?: string
  className?: string
  maxWidth?: string
  onTabChange?: (value: string) => void
}

const ExpandableTabs = ({
  tabs,
  defaultValue,
  className,
  maxWidth = 'max-w-md',
  onTabChange
}: ExpandableTabsProps) => {
  const [activeTab, setActiveTab] = useState(defaultValue || tabs[0]?.value || '')

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    onTabChange?.(value)
  }

  if (!tabs.length) {
    return null
  }

  return (
    <div className={cn('w-full', maxWidth, className)}>
      <Tabs value={activeTab} onValueChange={handleTabChange} className='gap-4'>
        <TabsList className='h-auto gap-2 rounded-xl p-1'>
          {tabs.map(({ icon: Icon, name, value }) => {
            const isActive = activeTab === value

            return (
              <motion.div
                key={value}
                layout
                className={cn(
                  'flex h-8 items-center justify-center overflow-hidden rounded-md',
                  isActive ? 'flex-1' : 'flex-none'
                )}
                onClick={() => handleTabChange(value)}
                initial={false}
                animate={{
                  width: isActive ? 120 : 32
                }}
                transition={{
                  type: 'tween',
                  stiffness: 400,
                  damping: 25
                }}
              >
                <TabsTrigger value={value} asChild>
                  <motion.div
                    className='flex h-8 w-full items-center justify-center'
                    animate={{ filter: 'blur(0px)' }}
                    exit={{ filter: 'blur(2px)' }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                  >
                    <Icon className='aspect-square size-4 flex-shrink-0' />
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.span
                          className='font-medium max-sm:hidden'
                          initial={{ opacity: 0, scaleX: 0.8 }}
                          animate={{ opacity: 1, scaleX: 1 }}
                          transition={{ duration: 0.25, ease: 'easeOut' }}
                          style={{ originX: 0 }}
                        >
                          {name}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </TabsTrigger>
              </motion.div>
            )
          })}
        </TabsList>

        {tabs.map(tab => (
          <TabsContent key={tab.value} value={tab.value}>
            <div className='text-muted-foreground text-sm'>{tab.content}</div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export default ExpandableTabs
