import { useEffect } from "react";
import PageCentered from "../../parts/pagelayouts/pagecentered";
import useAuth from "../../packages/auth/context/useauth";
import LoadingSpinner from "../../components/spinner/spinner";

type MagicCodePageProps = {
  code?: string;
};

const MagicCodePage = ({ code }: MagicCodePageProps) => {
  const { loginWithMagicLink } = useAuth();

  useEffect(() => {
    if (code?.length) {
      loginWithMagicLink(code);
    }
  }, [code]);

  return (
    <PageCentered position="middle">
      <LoadingSpinner />
    </PageCentered>
  );
};

export default MagicCodePage;
