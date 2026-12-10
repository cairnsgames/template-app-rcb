import Loyalty from "../../packages/loyalty/loyalty";
import LoyaltyProvider from "../../packages/loyalty/context/loyaltyprovider";
import PageFull from "../../parts/pagelayouts/pagefull";

const LoyaltyPage = () => {
  return (
    <PageFull className="pagesLoyaltyPage">
      <LoyaltyProvider>
        <Loyalty />
      </LoyaltyProvider>
    </PageFull>
  );
};

export default LoyaltyPage;
