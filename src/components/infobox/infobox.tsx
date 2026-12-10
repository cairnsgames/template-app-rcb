import { Children, cloneElement, isValidElement, ReactElement, useState } from "react";
import { Plus, Dash } from "react-bootstrap-icons";
import "./infobox.scss";
import { InfoBoxBodyProps, InfoBoxHeaderProps, InfoBoxProps } from "./infobox.types";

const Header = ({ children, isOpen, toggleBox, variant = "primary", className = "", style = {} }: InfoBoxHeaderProps) => (
  <div
    className={`infobox-header bg-${variant} ${className}`}
    onClick={toggleBox}
    style={style}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        toggleBox?.();
      }
    }}
    aria-expanded={isOpen}
  >
    <span className="toggle-icon">{isOpen ? <Dash /> : <Plus />}</span>
    <span>{children}</span>
  </div>
);

const Body = ({ children, isOpen, className = "", style = {} }: InfoBoxBodyProps) => (
  <div className={`infobox-body ${isOpen ? "open" : ""} ${className}`} style={style}>
    {children}
  </div>
);

const InfoBox = ({ children }: InfoBoxProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleBox = () => setIsOpen(!isOpen);

  const enhancedChildren = Children.map(children, (child) => {
    if (!isValidElement(child)) {
      return child;
    }
    if (child.type === Header) {
      return cloneElement(child as ReactElement<InfoBoxHeaderProps>, { isOpen, toggleBox });
    }
    if (child.type === Body) {
      return cloneElement(child as ReactElement<InfoBoxBodyProps>, { isOpen });
    }
    return child;
  });

  return <div className="infobox">{enhancedChildren}</div>;
};

InfoBox.Header = Header;
InfoBox.Body = Body;

export default InfoBox;
