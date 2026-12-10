import { useState, useRef, ReactNode, CSSProperties } from "react";
import "./ticket.scss";

type TicketProps = {
  variant?: string;
  ticket?: unknown;
  children?: ReactNode;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
};

type TicketSectionProps = {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

type TicketRaw = {
  start_time?: string;
  end_time?: string;
  event_description?: string;
};

type TicketDescriptionProps = {
  ticket: {
    start_time?: string;
    end_time?: string;
    description?: string | string[];
    raw?: TicketRaw;
  };
};

const TicketRoot = (props: TicketProps) => {
  const {
    variant = "primary",
    ticket,
    children,
    onClick,
    className,
    style,
  } = props;
  const [isExpanded, setIsExpanded] = useState(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  const handleClick = () => {
    setIsExpanded(true);
    setTimeout(() => {
      setIsExpanded(false);
      if (onClick) {
        onClick();
      }
    });
  };

  return (
    <div
      className={`ticket ${variant ? `ticket-${variant}` : ""} ${
        className || ""
      } ${isExpanded ? "expanded" : ""}`}
      style={style}
      onClick={handleClick}
      ref={ticketRef}
      role="button"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleClick();
        }
      }}
      tabIndex={0}
    >
      <div className="notch notch-left"></div>
      <div className="notch notch-right"></div>
      {children}
    </div>
  );
};

const TicketDescription = ({ ticket }: TicketDescriptionProps) => {
  const start_time = ticket.start_time ?? ticket.raw?.start_time;
  const end_time = ticket.end_time ?? ticket.raw?.end_time;

  const formatTime = (time: string) => time.substr(11, 5); // Extract HH:MM
  const formatDate = (time: string) => time.substr(0, 10); // Extract YYYY-MM-DD

  const startDate = start_time ? formatDate(start_time) : null;
  const endDate = end_time ? formatDate(end_time) : null;

  return (
    <div className="mt-2">
      <p>
        <strong>{ticket.raw?.event_description ?? ticket.description}</strong>
      </p>
      {start_time && end_time && (
        <p>
          {startDate === endDate
            ? `${startDate} ${formatTime(start_time)} - ${formatTime(end_time)}`
            : `${startDate} - ${endDate}`}
        </p>
      )}
    </div>
  );
};

const TicketHeader = ({ children, className, style }: TicketSectionProps) => (
  <div className={`ticket-header ${className || ""}`} style={style}>
    {children}
  </div>
);

const TicketBody = ({ children, className, style }: TicketSectionProps) => (
  <div className={`ticket-body ${className || ""}`} style={style}>
    {children}
  </div>
);

const TicketFooterBase = ({ children, className, style }: TicketSectionProps) => (
  <div className={`ticket-footer ${className || ""}`} style={style}>
    {children}
  </div>
);

const TicketFooterLeft = ({ children, className, style }: TicketSectionProps) => (
  <div className={`ticket-footer-left ${className || ""}`} style={style}>
    {children}
  </div>
);

const TicketFooterRight = ({ children, className, style }: TicketSectionProps) => (
  <div className={`ticket-footer-right ${className || ""}`} style={style}>
    {children}
  </div>
);

const TicketFooter = Object.assign(TicketFooterBase, {
  Left: TicketFooterLeft,
  Right: TicketFooterRight,
});

const Ticket = Object.assign(TicketRoot, {
  Header: TicketHeader,
  Body: TicketBody,
  Footer: TicketFooter,
  Description: TicketDescription,
});

export default Ticket;
