import PartnerForm from "../../mobile/pages/partners/partnerform";
import PageFull from "../../parts/pagelayouts/pagefull";
import {
  OfferingsProvider,
  useOfferings,
} from "../../mobile/pages/partners/offeringscontext";

// `id` and `roles` are accepted for existing callers but PartnerForm does not use them.
type PartnerProfilePageProps = {
  id?: string;
  roles?: unknown;
};

const PartnerProfileContent = () => {
  const { offerings, loading, error } = useOfferings();
  return (
    <PageFull className="pagesPartnerProfilePage">
      <PartnerForm
        offerings={offerings}
        offeringsLoading={loading}
        offeringsError={error}
      />
    </PageFull>
  );
};

const PartnerProfilePage = (_props: PartnerProfilePageProps) => (
  <OfferingsProvider>
    <PartnerProfileContent />
  </OfferingsProvider>
);

export default PartnerProfilePage;
