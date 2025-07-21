import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { publicProfileSchema, type TPublicProfileSchema } from "@/lib/schema/settingPage";
import { ProfileHeader } from "@/modules/setting/components/ProfilePictureHeader";
import SettingSection from "@/modules/setting/components/SettingSection";
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { BriefcaseBusiness, CaptionsIcon, FacebookIcon, GlobeIcon, InstagramIcon, LinkedinIcon, Mail, MapPin, Phone, UserIcon, YoutubeIcon } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { Button } from "@/components/ui/button";
import { FormPatternInput } from "@/components/shared/FormPatternInput";
import { cn } from "@/lib/utils";

export function PublicProfile() {
    const form = useForm<TPublicProfileSchema>({
        resolver: zodResolver(publicProfileSchema),
        // Provide default values to initialize the form state
        defaultValues: {
            caption: "",
            firstName: "Fuad",
            lastName: "Muhe",
            location: "",
            email: "",
            facebookLink: "",
            instagramLink: "",
            linkedinLink: "",
            phoneNumber: "",
            youtubeLink: "",
            hidePhoneNumber: false,
            hideEmail: false,
            companyName: "",
            companyWebsite: "",
        },
    })

    const onSubmit = async (data: TPublicProfileSchema) => {
        console.log("Form Data Submitted:", data);
        // Here you would typically send the data to your server
        // For example: await updateUserProfile(data);
    };
    return (
        <div className="bg-card rounded-lg p-4 ">
            <ProfileHeader />
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="w-full lg:w-10/12">
                    <Form {...form} >
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full">
                            <div className="flex flex-col gap-6">
                                <SettingSection>
                                    <div className="flex flex-col gap-4 max-w-56">
                                        <h2 className="font-semibold"> About Me </h2>
                                        <p className="text-muted-foreground ">
                                            Update your info to ensure your profile is up to date and stay connected!
                                        </p>
                                    </div>
                                    <div className="flex flex-col md:flex-row gap-6 flex-1">
                                        <div className="flex-1 flex flex-col gap-6">
                                            <FormField
                                                name="firstName"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>First Name</FormLabel>
                                                        <FormControl>
                                                            {/* Use our reusable component */}
                                                            <EnhancedInput placeholder="Enter your first name" {...field} showLeftSeparator leftElement={<UserIcon />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                name="phoneNumber"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Phone Number</FormLabel>
                                                        <FormControl>
                                                            <div
                                                                className={cn(
                                                                    // Base container styles
                                                                    "flex h-10 w-full items-center rounded-md border border-input bg-popover text-sm ring-offset-background",
                                                                    // Focus ring behavior for the entire container
                                                                    "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
                                                                    "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
                                                                    "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40",
                                                                )}
                                                            >
                                                                {/* 1. Left Element (Your Icon) */}
                                                                <div className="flex h-full shrink-0 items-center pl-3 pr-2 text-muted-foreground">
                                                                    <Phone size={18} />
                                                                </div>

                                                                {/* 2. Left Separator (Vertical Line) */}
                                                                <div className="h-5 w-px shrink-0 bg-border" />

                                                                {/* 3. The Actual Input Component */}
                                                                <FormPatternInput
                                                                    className={cn(
                                                                        "h-full w-full flex-1 border-0 bg-transparent px-3 py-2 shadow-none",
                                                                        "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0",
                                                                        "py-6"
                                                                    )}
                                                                    format="(###) ###-####"
                                                                    mask={"_"}
                                                                    placeholder="(123) 456-7890"
                                                                    onValueChange={(values) => {
                                                                        field.onChange(values.value);
                                                                    }}
                                                                    ref={field.ref}
                                                                    name={field.name}
                                                                    onBlur={field.onBlur}
                                                                    disabled={field.disabled}
                                                                />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="hidePhoneNumber"
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 pt-2 ml-auto">
                                                        <FormControl>
                                                            <Checkbox
                                                                // Manually connect the checked state and the change handler
                                                                checked={field.value}
                                                                onCheckedChange={field.onChange}
                                                            />
                                                        </FormControl>
                                                        <div className="space-y-1 leading-none">
                                                            <FormLabel>
                                                                Hide Phone Number
                                                            </FormLabel>
                                                            <FormMessage />
                                                        </div>
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                name="location"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Location</FormLabel>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your location" {...field} showLeftSeparator leftElement={<MapPin />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="flex-1 flex flex-col gap-6">
                                            <FormField
                                                name="lastName"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Last Name</FormLabel>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your last name" {...field} showLeftSeparator leftElement={<UserIcon />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                name="email"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Email</FormLabel>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your email" {...field} showLeftSeparator leftElement={<Mail />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="hideEmail"
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 pt-2 ml-auto">
                                                        <FormControl>
                                                            <Checkbox
                                                                // Manually connect the checked state and the change handler
                                                                checked={field.value}
                                                                onCheckedChange={field.onChange}
                                                            />
                                                        </FormControl>
                                                        <div className="space-y-1 leading-none">
                                                            <FormLabel>
                                                                Hide Email
                                                            </FormLabel>
                                                            <FormMessage />
                                                        </div>
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                name="caption"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>About Me</FormLabel>
                                                        <FormControl>
                                                            <div className='relative '>
                                                                <div className='text-muted-foreground pointer-events-none absolute start-0 top-2 flex items-center justify-center ps-3 peer-disabled:opacity-50'>
                                                                    <CaptionsIcon />
                                                                    <span className='sr-only'>About</span>
                                                                </div>
                                                                <Textarea {...field} placeholder='Enter your about me' className='peer ps-9' />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </SettingSection>
                                <SettingSection>
                                    <div className="flex flex-col gap-4 max-w-56">
                                        <h2 className="font-semibold">  Social info  </h2>
                                        <p className="text-muted-foreground ">
                                            Link your social media accounts to share more about yourself!
                                        </p>
                                    </div>
                                    <div className="flex flex-col md:flex-row gap-6 flex-1">
                                        <div className="flex-1 flex flex-col gap-6">
                                            <FormField
                                                name="facebookLink"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your Facebook link" {...field} showLeftSeparator leftElement={<FacebookIcon />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                name="youtubeLink"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your YouTube link" {...field} showLeftSeparator leftElement={<YoutubeIcon />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="flex-1 flex flex-col gap-6">
                                            <FormField
                                                name="instagramLink"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your Instagram link" {...field} showLeftSeparator leftElement={<InstagramIcon />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                name="linkedinLink"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your LinkedIn link" {...field} showLeftSeparator leftElement={<LinkedinIcon />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </SettingSection>
                                <SettingSection>
                                    <div className="flex flex-col gap-4 max-w-56">
                                        <h2 className="font-semibold">  Company Information  </h2>
                                        <p className="text-muted-foreground ">
                                            Link your company information
                                        </p>
                                    </div>
                                    <div className="flex flex-col md:flex-row gap-6 flex-1">
                                        <div className="flex-1 flex flex-col gap-6">
                                            <FormField
                                                name="companyName"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your company name" {...field} showLeftSeparator leftElement={<BriefcaseBusiness />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="flex-1 flex flex-col gap-6">
                                            <FormField
                                                name="companyWebsite"
                                                control={form.control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormControl>
                                                            <EnhancedInput placeholder="Enter your company website" {...field} showLeftSeparator leftElement={<GlobeIcon />} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </SettingSection>
                                <div className="ml-auto space-x-4">
                                    <Button variant="outline" onClick={() => form.reset()}>
                                        Discard changes
                                    </Button>
                                    <LoadingButton isLoading={form.formState.isSubmitting} loadingText="Saving">
                                        Save changes
                                    </LoadingButton>
                                </div>
                            </div>
                        </form>
                    </Form>
                </div>
                <div className="w-2/12 hidden md:flex flex-col gap-4">
                    <p>hello</p>
                </div>
            </div>
        </div>
    )
}
