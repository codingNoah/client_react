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
import { Plus, FileText, Sparkles } from "lucide-react"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Dot } from "lucide-react"
import { FormNumericInput } from "@/components/shared/FormNumericInput"

import { dealStructureSchema } from "@/modules/property-listing/lib/type"

type DealStructureFormData = z.infer<typeof dealStructureSchema>

interface DealStructureModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DealStructureModal({ open, onOpenChange }: DealStructureModalProps) {
  const [liens, setLiens] = useState<string[]>([])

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
    setLiens([...liens, `Lien ${liens.length + 1}`])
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
              <span
                onClick={addLien}
                className="inline-flex items-center gap-2 text-card-foreground text-sm font-[400] cursor-pointer"
                >
                <span className="inline-flex items-center justify-center bg-card rounded-[0.31rem] p-1.5">
                    <Plus className="size-4 text-muted-foreground" />
                </span>
                Add Lien
              </span>
              {liens.length > 0 && (
                <div className="space-y-2">
                  {liens.map((lien, index) => (
                    <div key={index} className="p-3 border rounded-md bg-gray-50">
                      {lien}
                    </div>
                  ))}
                </div>
              )}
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
