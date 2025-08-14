"use client"

import { useState } from "react"
import { useFieldArray, useForm, type SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, Sparkles, Trash2, Calendar as CalendarIcon } from "lucide-react"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Dot } from "lucide-react"
import { FormNumericInput } from "@/components/shared/FormNumericInput"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"

import { dealStructureSchema } from "@/modules/property-listing/lib/type"

type DealStructureFormData = z.infer<typeof dealStructureSchema>

interface DealStructureModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DealStructureModal({ open, onOpenChange }: DealStructureModalProps) {
  // liens managed via RHF field array (not local state)
  const [lienOpen, setLienOpen] = useState<Record<number, boolean>>({})
  const [lienMonth, setLienMonth] = useState<Record<number, Date | undefined>>({})
  const [lienValue, setLienValue] = useState<Record<number, string>>({})

  const lienTypes = [
    "Tax",
    "HOA",
    "Mechanics",
    "Utility",
    "Solar",
    "Child Support",
    "HVAC",
    "Water Softener",
    "Hard Money",
    "Other",
  ]

  const form = useForm<DealStructureFormData>({
    resolver: zodResolver(dealStructureSchema) as any,
    defaultValues: {
      listingPrice: "10000",
      buyItNowPrice: "50000",
      minimumOffersPrice: "30000",
      wholesaleContractAmount: "10000",
      afterRepairValue: "10000",
      companyName: "Type",
      escrowOfficer: "Name",
      closeOfEscrow: "2029-12-12",
      liens: [],
      earnestMoneyDeposit1: "500",
      earnestMoneyDeposit2: "5000",
    },
  })

  const { fields: lienFields, append: appendLien, remove } = useFieldArray({
    control: form.control,
    name: "liens",
  })

  // Close of Escrow input state based on demo pattern
  const initialClose = form.getValues("closeOfEscrow")
  const initialCloseDate = initialClose ? new Date(initialClose) : undefined
  const [closeOpen, setCloseOpen] = useState(false)
  const [closeMonth, setCloseMonth] = useState<Date | undefined>(initialCloseDate)
  const [closeValue, setCloseValue] = useState<string>(formatDate(initialCloseDate))

  const onSubmit: SubmitHandler<DealStructureFormData> = (data) => {
    console.log("Form submitted:", data)
    onOpenChange(false)
  }

  const addLien = () => {
    appendLien({ type: "", amount: "", monthlyPayment: "", maturityDate: "", hoaHead: "", hoaName: "" })
  }

  function formatDate(date?: Date) {
    if (!date) return ""
    try {
      return date.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    } catch {
      return ""
    }
  }

  function isValidDate(date?: Date) {
    if (!date) return false
    return !isNaN(date.getTime())
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="bg-card text-card-foreground w-[100vw] sm:w-[90vw] lg:min-w-[51vw] max-w-4xl max-h-[100vh] min-h-[100vh] md:min-h-[73vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between space-y-0 mb-4 sm:mb-5">
          <div className="flex items-center gap-4">
            <DialogTitle className="text-xl font-[500]">Deal Structure</DialogTitle>
            <span className="text-muted-foreground text-sm flex items-center gap-1">
              <Dot className="w-4 h-4" />
              Saved 2 Minutes Ago
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-[#0066FF] bg-[#E6F0FF] border-[#2569F6] hover:bg-blue-50 px-4 py-2"
            >
              <FileText className="w-5 h-5" />
              Generate Contract
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-[#0066FF] bg-[#E6F0FF] border-[#2569F6] hover:bg-blue-50 px-4 py-2"
            >
              <Sparkles className="w-5 h-5" />
              Acquisitions Report
            </Button>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Contract Details Section */}
            <div className="space-y-4 bg-form-gray p-3 sm:p-4 rounded-[0.5rem]">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Contract Details</h3>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground font-[500]">Deal type:</span>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800 px-4 py-1 rounded-[2.5rem]">
                    Cash
                  </Badge>
                </div>
              </div>

              {/* Price Fields Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="listingPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground text-sm font-[500]">Listing Price</FormLabel>
                      <FormControl>
                        <FormNumericInput
                          value={field.value}
                          onValueChange={(vals) => field.onChange(vals.value)}
                          prefix="$"
                          placeholder="$"
                          thousandSeparator="," 
                          allowNegative={false}
                          decimalScale={0}
                          className="h-12 bg-card"
                          name={field.name}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="buyItNowPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground text-sm font-[500]">Buy it Now Price</FormLabel>
                      <FormControl>
                        <FormNumericInput
                          value={field.value}
                          onValueChange={(vals) => field.onChange(vals.value)}
                          prefix="$"
                          placeholder="$"
                          thousandSeparator="," 
                          allowNegative={false}
                          decimalScale={0}
                          className="h-12 bg-card"
                          name={field.name}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="minimumOffersPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground text-sm font-[500]">Minimum Offers Price</FormLabel>
                      <FormControl>
                        <FormNumericInput
                          value={field.value}
                          onValueChange={(vals) => field.onChange(vals.value)}
                          prefix="$"
                          placeholder="$"
                          thousandSeparator="," 
                          allowNegative={false}
                          decimalScale={0}
                          className="h-12 bg-card"
                          name={field.name}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Wholesale Contract Amount */}
              <FormField
                control={form.control}
                name="wholesaleContractAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-muted-foreground text-sm font-[500]">Wholesale Contract Purchase Amount</FormLabel>
                    <FormControl>
                      <FormNumericInput
                        value={field.value}
                        onValueChange={(vals) => field.onChange(vals.value)}
                        prefix="$"
                        placeholder="$"
                        thousandSeparator="," 
                        allowNegative={false}
                        decimalScale={0}
                        className="h-12 bg-card min-w-[100%] max-w-[100%]"
                        name={field.name}
                        onBlur={field.onBlur}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* After Repair Value */}
              <FormField
                control={form.control}
                name="afterRepairValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-muted-foreground text-sm font-[500]">After Repair Value</FormLabel>
                    <FormControl>
                      <FormNumericInput
                        value={field.value}
                        onValueChange={(vals) => field.onChange(vals.value)}
                        prefix="$"
                        placeholder="$"
                        thousandSeparator="," 
                        allowNegative={false}
                        decimalScale={0}
                        className="h-12 bg-card min-w-[100%] max-w-[100%]"
                        name={field.name}
                        onBlur={field.onBlur}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Liens Section */}
            <div className="space-y-4 bg-form-gray p-3 sm:p-4 rounded-[0.5rem]">
              <h3 className="text-lg font-medium">Liens</h3>

              {form.watch("liens").map((_, index) => (
                <div key={index} className="rounded-lg p-3 space-y-1">
                  <div className="grid grid-cols-1 md:grid-cols-[repeat(4,1fr)_0.2fr]  gap-4 items-end">
                    <div className="space-y-2 text-muted-foreground font-[500]">
                      <FormLabel>Lien Type</FormLabel>
                      <FormControl>
                        <Select
                        value={form.watch(`liens.${index}.type`)}
                        onValueChange={(v) => form.setValue(`liens.${index}.type`, v, { shouldDirty: true })}
                        >
                            <SelectTrigger className="bg-card !h-10 !w-full !mb-0">
                                <SelectValue  placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                                {lienTypes.map((t) => (
                                <SelectItem  key={t} value={t}>
                                    {t}
                                </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                      </FormControl>
                    </div>

                    {form.watch(`liens.${index}.type`) && (
                      <>
                        <div className="space-y-2 text-muted-foreground font-[500]">
                          <FormLabel>Amount</FormLabel>
                          <FormNumericInput
                            value={form.watch(`liens.${index}.amount`) || ""}
                            onValueChange={(vals) => form.setValue(`liens.${index}.amount`, vals.value, { shouldDirty: true })}
                            prefix="$"
                            placeholder="$"
                            thousandSeparator="," 
                            allowNegative={false}
                            decimalScale={0}
                            className="h-10 bg-card"
                          />
                        </div>

                        <div className="space-y-2 text-muted-foreground font-[500]">
                          <FormLabel>Monthly Payment</FormLabel>
                          <FormNumericInput
                            value={form.watch(`liens.${index}.monthlyPayment`) || ""}
                            onValueChange={(vals) => form.setValue(`liens.${index}.monthlyPayment`, vals.value, { shouldDirty: true })}
                            prefix="$"
                            placeholder="$"
                            thousandSeparator="," 
                            allowNegative={false}
                            decimalScale={0}
                            className="h-10 bg-card"
                          />
                        </div>

                        <div className="space-y-2 text-muted-foreground font-[500]">
                          <FormLabel>Maturity Date</FormLabel>
                            <div className="relative flex gap-2">
                                <Input
                                value={
                                    lienValue[index] ??
                                    (form.watch(`liens.${index}.maturityDate`) ? formatDate(new Date(form.watch(`liens.${index}.maturityDate`))) : "")
                                }
                                placeholder="January 01, 2025"
                                className="bg-card text-muted-foreground h-10 pr-10"
                                onChange={(e) => {
                                    const v = e.target.value
                                    setLienValue((p) => ({ ...p, [index]: v }))
                                    const d = new Date(v)
                                    if (isValidDate(d)) {
                                    form.setValue(`liens.${index}.maturityDate`, d.toISOString(), { shouldDirty: true })
                                    setLienMonth((p) => ({ ...p, [index]: d }))
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "ArrowDown") {
                                    e.preventDefault()
                                    setLienOpen((p) => ({ ...p, [index]: true }))
                                    }
                                }}
                                />
                                <Popover open={!!lienOpen[index]} onOpenChange={(o) => setLienOpen((p) => ({ ...p, [index]: o }))}>
                                <PopoverTrigger asChild>
                                    <Button id={`lien-date-${index}`} variant="ghost" className="absolute top-1/2 right-2 size-6 -translate-y-1/2">
                                    <CalendarIcon className="size-3.5" />
                                    <span className="sr-only">Pick a date</span>
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto overflow-hidden p-0" align="end" alignOffset={-8} sideOffset={10}>
                                    <Calendar
                                    mode="single"
                                    selected={form.watch(`liens.${index}.maturityDate`) ? new Date(form.watch(`liens.${index}.maturityDate`)) : undefined}
                                    month={lienMonth[index]}
                                    onMonthChange={(m) => setLienMonth((p) => ({ ...p, [index]: m }))}
                                    onSelect={(d) => {
                                        if (d) {
                                        form.setValue(`liens.${index}.maturityDate`, d.toISOString(), { shouldDirty: true })
                                        setLienValue((p) => ({ ...p, [index]: formatDate(d) }))
                                        }
                                        setLienOpen((p) => ({ ...p, [index]: false }))
                                    }}
                                    />
                                </PopoverContent>
                                </Popover>
                          </div>
                        </div>

                        <div className="items-center bg-card justify-end rounded-lg border-border border">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => remove(index)}
                            className="h-10 w-10 p-0 text-red-400 hover:text-red-600"
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}

              <span
                onClick={() => appendLien({ type: "", amount: "", monthlyPayment: "", maturityDate: "", hoaHead: "", hoaName: "" })}
                className="inline-flex items-center gap-2 text-muted-foreground text-sm font-[400] cursor-pointer"
              >
                <span className="inline-flex items-center justify-center bg-card rounded-[0.31rem] p-1.5">
                  <Plus className="size-4 text-muted-foreground" />
                </span>
                Add Lien
              </span>
            </div>

            {/* Title Company / Attorney Section */}
            <div className="space-y-4 bg-form-gray p-3 sm:p-4 rounded-[0.5rem]">
              <h3 className="text-lg font-medium">Title Company / Attorney</h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground text-sm font-[500]">Company Name</FormLabel>
                      <FormControl>
                        <Input {...field} className="h-10 bg-card" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="escrowOfficer"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground text-sm font-[500]">Escrow Officer</FormLabel>
                      <FormControl>
                        <Input {...field} className="h-10 bg-card" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="closeOfEscrow"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground text-sm font-[500]">Close of Escrow</FormLabel>
                      <FormControl>
                        <div className="relative flex gap-2">
                          <Input
                            value={
                              closeValue || (field.value ? formatDate(new Date(field.value)) : "")
                            }
                            placeholder="January 01, 2025"
                            className="bg-card text-card-foreground h-10 pr-10"
                            onChange={(e) => {
                              const v = e.target.value
                              setCloseValue(v)
                              const d = new Date(v)
                              if (isValidDate(d)) {
                                field.onChange(d.toISOString())
                                setCloseMonth(d)
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "ArrowDown") {
                                e.preventDefault()
                                setCloseOpen(true)
                              }
                            }}
                          />
                          <Popover open={closeOpen} onOpenChange={setCloseOpen}>
                            <PopoverTrigger asChild>
                              <Button id='date-picker' variant='ghost' className='absolute top-1/2 right-2 size-6 -translate-y-1/2'>
                                <CalendarIcon className='size-3.5' />
                                <span className='sr-only'>Pick a date</span>
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className='w-auto overflow-hidden p-0' align='end' alignOffset={-8} sideOffset={10}>
                              <Calendar
                                mode='single'
                                selected={field.value ? new Date(field.value) : undefined}
                                month={closeMonth}
                                onMonthChange={setCloseMonth}
                                onSelect={(date) => {
                                  if (date) {
                                    field.onChange(date.toISOString())
                                    setCloseValue(formatDate(date))
                                  }
                                  setCloseOpen(false)
                                }}
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-2">
                  <Label className="text-muted-foreground text-sm font-[500]">Ernest Money Deposit</Label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <FormField
                      control={form.control}
                      name="earnestMoneyDeposit1"
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <FormNumericInput
                              value={field.value}
                              onValueChange={(vals) => field.onChange(vals.value)}
                              prefix="$"
                              placeholder="$"
                              thousandSeparator="," 
                              allowNegative={false}
                              decimalScale={0}
                              className="h-10 bg-card"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="earnestMoneyDeposit2"
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <FormNumericInput
                              value={field.value}
                              onValueChange={(vals) => field.onChange(vals.value)}
                              prefix="$"
                              placeholder="$"
                              thousandSeparator="," 
                              allowNegative={false}
                              decimalScale={0}
                              className="h-10 bg-card"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="px-6">
                Cancel
              </Button>
              <Button type="submit" className="px-6 bg-blue-600 hover:bg-blue-700">
                Save
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
