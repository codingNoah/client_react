import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";

const members = [
  { id: 1, src: "https://i.pravatar.cc/80?img=1" },
  { id: 2, src: "https://i.pravatar.cc/80?img=2" },
  { id: 3, src: "https://i.pravatar.cc/80?img=3" },
  { id: 4, src: "https://i.pravatar.cc/80?img=4" },
  { id: 5, src: "https://i.pravatar.cc/80?img=5" },
  { id: 6, src: "https://i.pravatar.cc/80?img=6" },
];

export function PublishAgreement() {
  return (
    <div className="space-y-8 rounded-lg border p-4">
      <h2 className="text-xl font-semibold tracking-tight">Publish</h2>
      <div className="bg-secondary text-card-foreground rounded-xl border p-2 shadow">
        <h3 className="font-semibold">Business Agreement</h3>
        <div className="mt-4 flex items-start space-x-3">
          <Checkbox id="agreement" className="mt-1" />
          <div className="grid gap-2">
            <label
              htmlFor="agreement"
              className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              <p>
                I agree to, acknowledge and understand the following: I am (or I
                have authority to act on behalf of) the owner of this home; I
                will not provide incorrect information or state a
                discriminatory; I will be posting my property for sale on
                homedispo.com and I will solely be responsible for maintaining
                and updating the posting and responding to and negotiating
                potential offers to purchase the property. Home Dispo is not
                providing me with any real estate brokerage services as part of
                this posting. I will comply with the Home Dispo Terms of use and
                Listing Quality Policy.
              </p>
            </label>
            <label
              htmlFor="agreement"
              className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              <p>
                I also agree that by clicking below, Home Dispo and real estate
                professionals may call or text me for marketing purposes, which
                may involve use of automated means and prerecorded / artificial
                voices. Consent is not a condition of buying any property, goods
                or services, Message/data rates may apply.
              </p>
            </label>
          </div>
        </div>
      </div>
      <div>
        <h3 className="font-semibold">Shared with</h3>
        <div className="mt-4 flex space-x-2 overflow-hidden p-1">
          {members.map((member) => (
            <Avatar
              key={member.id}
              className="ring-background inline-block size-12 rounded-full ring-2"
            >
              <AvatarImage src={member.src} />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
          ))}
        </div>
      </div>
    </div>
  );
}
