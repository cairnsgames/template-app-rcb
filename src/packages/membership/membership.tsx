import { MembershipProvider } from "./context/membershipsprovider";
import { MembershipProps } from "./membership.types";

const Membership = ({ children }: MembershipProps) => <MembershipProvider>{children}</MembershipProvider>;

export default Membership;
