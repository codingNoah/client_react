"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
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

import { dealStructureSchema } from "@/modules/property-listing/lib/type"

type DealStructureFormData = z.infer<typeof dealStructureSchema>

interface DealStructureModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DealStructureModal({ open, onOpenChange }: DealStructureModalProps) {
  type Lien = {
    type: string
    amount: string
    monthlyPayment: string
    maturityDate: string
    hoaHead?: string
    hoaName?: string
  }

  const [liens, setLiens] = useState<Lien[]>([])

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
    resolver: zodResolver(dealStructureSchema),
    defaultValues: {
      listingPrice: "10000",
      buyItNowPrice: "50000",
      minimumOffersPrice: "30000",
      wholesaleContractAmount: "10000",
      afterRepairValue: "10000",
      companyName: "Type",
      escrowOfficer: "Name",
      closeOfEscrow: "2029-12-12",
      earnestMoneyDeposit1: "500",
      earnestMoneyDeposit2: "5000",
    },
  })

  const onSubmit = (data: DealStructureFormData) => {
    console.log("Form submitted:", data)
    onOpenChange(false)
  }

  const addLien = () => {
    setLiens((prev) => [
      ...prev,
      { type: "", amount: "", monthlyPayment: "", maturityDate: "" },
    ])
  }

  const updateLien = (
    index: number,
    key: keyof Lien,
    value: string,
  ) => {
    setLiens((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [key]: value }
      return next
    })
  }

  const removeLien = (index: number) => {
    setLiens((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="bg-card text-card-foreground max-w-4xl min-w-[50vw] max-h-[90vh] min-h-[73vh] overflow-y-auto p-6">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 mb-5">
          <div className="flex items-center gap-4">
            <DialogTitle className="text-xl font-[500]">Deal Structure</DialogTitle>
            <span className="text-muted-foreground text-sm flex items-center gap-1">
              <Dot className="w-4 h-4" />
              Saved 2 Minutes Ago
            </span>
          </div>
          <div className="flex gap-2">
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
            <div className="space-y-4 bg-[#F2F2F799] p-3 rounded-[0.5rem]">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Contract Details</h3>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Deal type:</span>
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
                      <FormLabel className="text-gray-800 text-sm font-[400]">Listing Price</FormLabel>
                      <FormControl>
                        <FormNumericInput
                          value={field.value}
                          onValueChange={(vals) => field.onChange(vals.value)}
                          prefix="$"
                          thousandSeparator="," 
                          allowNegative={false}
                          decimalScale={0}
                          className="h-12 bg-white"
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
                      <FormLabel className="text-gray-800 text-sm font-[400]">Buy it Now Price</FormLabel>
                      <FormControl>
                        <FormNumericInput
                          value={field.value}
                          onValueChange={(vals) => field.onChange(vals.value)}
                          prefix="$"
                          thousandSeparator="," 
                          allowNegative={false}
                          decimalScale={0}
                          className="h-12 bg-white"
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
                      <FormLabel className="text-gray-800 text-sm font-[400]">Minimum Offers Price</FormLabel>
                      <FormControl>
                        <FormNumericInput
                          value={field.value}
                          onValueChange={(vals) => field.onChange(vals.value)}
                          prefix="$"
                          thousandSeparator="," 
                          allowNegative={false}
                          decimalScale={0}
                          className="h-12 bg-white"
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
                    <FormLabel className="text-gray-800 text-sm font-[400]">Wholesale Contract Purchase Amount</FormLabel>
                    <FormControl>
                      <FormNumericInput
                        value={field.value}
                        onValueChange={(vals) => field.onChange(vals.value)}
                        prefix="$"
                        thousandSeparator="," 
                        allowNegative={false}
                        decimalScale={0}
                        className="h-12 bg-white max-w-md"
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
                    <FormLabel className="text-gray-800 text-sm font-[400]">After Repair Value</FormLabel>
                    <FormControl>
                      <FormNumericInput
                        value={field.value}
                        onValueChange={(vals) => field.onChange(vals.value)}
                        prefix="$"
                        thousandSeparator="," 
                        allowNegative={false}
                        decimalScale={0}
                        className="h-12 bg-white max-w-md"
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
            <div className="space-y-4 bg-[#F2F2F799] p-3 rounded-[0.5rem]">
              <h3 className="text-lg font-medium">Liens</h3>

              {liens.map((lien, index) => (
                <div key={index} className="bg-white/70 rounded-lg p-3 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div className="space-y-2">
                      <FormLabel>Lien Type</FormLabel>
                      <Select
                        value={lien.type}
                        onValueChange={(v) => updateLien(index, "type", v)}
                      >
                        <SelectTrigger className="bg-white">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {lienTypes.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {lien.type && (
                      <>
                        <div className="space-y-2">
                          <FormLabel>Amount</FormLabel>
                          <FormNumericInput
                            value={lien.amount}
                            onValueChange={(vals) => updateLien(index, "amount", vals.value)}
                            prefix="$"
                            thousandSeparator="," 
                            allowNegative={false}
                            decimalScale={0}
                            className="h-12 bg-white"
                          />
                        </div>

                        <div className="space-y-2">
                          <FormLabel>Monthly Payment</FormLabel>
                          <FormNumericInput
                            value={lien.monthlyPayment}
                            onValueChange={(vals) => updateLien(index, "monthlyPayment", vals.value)}
                            prefix="$"
                            thousandSeparator="," 
                            allowNegative={false}
                            decimalScale={0}
                            className="h-12 bg-white"
                          />
                        </div>

                        <div className="space-y-2">
                          <FormLabel>Maturity Date</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="justify-start h-12">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {lien.maturityDate ? lien.maturityDate : "mm/dd/yyyy"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-2" align="start">
                              <Input
                                type="date"
                                value={lien.maturityDate}
                                onChange={(e) => updateLien(index, "maturityDate", e.target.value)}
                                className="h-10"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        <div className="flex items-center justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => removeLien(index)}
                            className="h-10 w-10 p-0 text-red-400 hover:text-red-600"
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>

                  {lien.type === "HOA" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <FormLabel>HOA Head</FormLabel>
                        <Input
                          value={lien.hoaHead ?? ""}
                          onChange={(e) => updateLien(index, "hoaHead", e.target.value)}
                          className="bg-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <FormLabel>HOA Name</FormLabel>
                        <Input
                          value={lien.hoaName ?? ""}
                          onChange={(e) => updateLien(index, "hoaName", e.target.value)}
                          className="bg-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              <span
                onClick={addLien}
                className="inline-flex items-center gap-2 text-card-foreground text-sm font-[400] cursor-pointer"
              >
                <span className="inline-flex items-center justify-center bg-card rounded-[0.31rem] p-1.5">
                  <Plus className="size-4 text-muted-foreground" />
                </span>
                Add Lien
              </span>
            </div>

            {/* Title Company / Attorney Section */}
            <div className="space-y-4 bg-[#F2F2F799] p-3 rounded-[0.5rem]">
              <h3 className="text-lg font-medium">Title Company / Attorney</h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-800 text-sm font-[400]">Company Name</FormLabel>
                      <FormControl>
                        <Input {...field} className="h-12 bg-white" />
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
                      <FormLabel className="text-gray-800 text-sm font-[400]">Escrow Officer</FormLabel>
                      <FormControl>
                        <Input {...field} className="h-12 bg-white" />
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
                      <FormLabel className="text-gray-800 text-sm font-[400]">Close of Escrow</FormLabel>
                      <FormControl>
                        <Input {...field} type="date" className="h-12 bg-white" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-2">
                  <Label className="text-gray-800 text-sm font-[400]">Ernest Money Deposit</Label>
                  <div className="flex gap-2">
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
                              thousandSeparator="," 
                              allowNegative={false}
                              decimalScale={0}
                              className="h-12 bg-white"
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
                              thousandSeparator="," 
                              allowNegative={false}
                              decimalScale={0}
                              className="h-12 bg-white"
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
            <div className="flex justify-end gap-3">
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
