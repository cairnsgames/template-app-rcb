import React, { MouseEvent, ReactNode } from "react";
import { Dropdown } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import useAuth from "../../../packages/auth/context/useauth";
import useUser from "../../../packages/auth/context/useuser";
import { PersonCircle } from "react-bootstrap-icons";

type CustomToggleProps = {
  children?: ReactNode;
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
};

const CustomToggle = React.forwardRef<HTMLDivElement, CustomToggleProps>(({ children, onClick }, ref) => (
  <div
    ref={ref}
    onClick={(e) => {
      e.preventDefault();
      if (onClick) onClick(e);
    }}
    style={{ display: "inline-block" }}
  >
    {children}
  </div>
));

const FaceDropdown = () => {
  const { t } = useTranslation();
  const { logout, isLoggedIn } = useAuth();
  const { user, isPartner } = useUser();

  if (!user) {
    return null;
  }

  return (
    <Dropdown align="end">
      <Dropdown.Toggle as={CustomToggle} id="dropdown-custom-components">
        <PersonCircle size={24} className="ms-3" style={{ color: "white" }} />
      </Dropdown.Toggle>
      <Dropdown.Menu>
        {isLoggedIn && <Dropdown.Item disabled>{t('faceDropdown.welcome')} {user.firstname}</Dropdown.Item>}
        {isLoggedIn && <Dropdown.Item href="#profile">{t('faceDropdown.profile')}</Dropdown.Item>}
        {isLoggedIn && isPartner && <Dropdown.Item href="#partner/profile">{t('faceDropdown.partner')}</Dropdown.Item>}
        {isLoggedIn && !isPartner && <Dropdown.Item href="#partner">{t('faceDropdown.partner')}</Dropdown.Item>}
        {isLoggedIn && <Dropdown.Item href="#orders">{t('faceDropdown.accounts')}</Dropdown.Item>}
        <Dropdown.Item href="#landing">{t('faceDropdown.about')}</Dropdown.Item>
        {isLoggedIn && (
          <Dropdown.Item
            onClick={() => {
              logout();
              window.location.hash = "home";
            }}
          >
            {t('faceDropdown.logout')}
          </Dropdown.Item>
        )}
        {!isLoggedIn && <Dropdown.Item href="#login">{t('faceDropdown.login')}</Dropdown.Item>}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default FaceDropdown;
