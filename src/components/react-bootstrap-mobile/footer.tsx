import React, { useState, useEffect, ReactNode, ReactElement, CSSProperties, ComponentProps, MouseEvent } from "react";
import { Container, Button } from "react-bootstrap";
import { List } from "react-bootstrap-icons";
import "./footer.scss";

type ClickableProps = {
  onClick?: (e?: MouseEvent<HTMLElement>) => void;
};

type FooterProps = {
  children?: ReactNode;
  variant?: string;
};

type FooterIconProps = ComponentProps<typeof Button>;

type FooterCenterProps = {
  children?: ReactNode;
  className?: string;
  handleIconClick?: () => void;
};

type MenuStyle = CSSProperties & { "--menu-item-count"?: number };

const FooterIcon = ({ children, className = "", style = {}, onClick, ...props }: FooterIconProps) => (
  <Button
    variant="link"
    className={`icon-button ${className}`}
    style={style}
    onClick={(e) => {
      if (onClick) onClick(e);
    }}
    {...props}
  >
    {children}
  </Button>
);

const FooterCenter = ({ children, className, handleIconClick }: FooterCenterProps) => {
  const [menuItemCount, setMenuItemCount] = useState(0);

  useEffect(() => {
    setMenuItemCount(React.Children.count(children));
  }, [children]);

  const menuStyle: MenuStyle = { "--menu-item-count": menuItemCount };

  return (
    <div className={`footer-menu ${className}`} style={menuStyle}>
      {React.Children.toArray(children).map((child, index) =>
        React.isValidElement<ClickableProps>(child)
          ? React.cloneElement(child, { onClick: handleIconClick, key: index })
          : child
      )}
    </div>
  );
};

const FooterRoot = ({ children, variant }: FooterProps) => {
  const [hideMenu, setHideMenu] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [leftChildren, setLeftChildren] = useState<ReactElement<ClickableProps>[]>([]);
  const [rightChildren, setRightChildren] = useState<ReactElement<ClickableProps>[]>([]);

  const toggleMenu = () => {
    setHideMenu(false);
    setShowMenu(!showMenu);
  };

  const handleIconClick = () => {
    setShowMenu(false);
  };

  useEffect(() => {
    const nonCenterChildren = React.Children.toArray(children).filter(
      (child): child is ReactElement<ClickableProps> =>
        React.isValidElement(child) && child.type !== FooterCenter
    );
    const half = Math.ceil(nonCenterChildren.length / 2);

    setLeftChildren(nonCenterChildren.slice(0, half));
    setRightChildren(nonCenterChildren.slice(half));
  }, [children]);

  return (
    <div className={`footer ${variant ? `footer-${variant}` : ""}`}>
      <Container className="d-flex justify-content-between align-items-center">
        <div className="w-50 left-icons d-flex justify-content-around align-items-center">
          {leftChildren.map((child, index) =>
            React.cloneElement(child, { onClick: handleIconClick, key: index })
          )}
        </div>
        <div className="central-icon" onClick={toggleMenu}>
          <List size={30} />
        </div>
        <div className="w-50 right-icons d-flex justify-content-around align-items-center">
          {rightChildren.map((child, index) =>
            React.cloneElement(child, { onClick: handleIconClick, key: index })
          )}
        </div>
      </Container>
      {!hideMenu && (
        <FooterCenter className={showMenu ? "show" : "hide"} handleIconClick={handleIconClick}>
          {React.Children.map(children, (child) =>
            React.isValidElement<FooterCenterProps>(child) && child.type === FooterCenter
              ? child.props.children
              : null
          )}
        </FooterCenter>
      )}
    </div>
  );
};

const Footer = Object.assign(FooterRoot, {
  Icon: FooterIcon,
  Center: FooterCenter,
});

export default Footer;
