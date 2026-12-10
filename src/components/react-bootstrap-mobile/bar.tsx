import React, { useRef, useState, ReactElement, ReactNode, CSSProperties, MouseEvent } from 'react';
import { Nav } from 'react-bootstrap';
import './bar.scss';

type BarProps = {
  children?: ReactNode;
  variant?: string;
  className?: string;
  style?: CSSProperties;
  defaultActiveKey?: string;
  onSelect: (key: string | number, e: MouseEvent) => void;
};

type BarChildProps = {
  eventKey?: string;
  onClick?: (e: MouseEvent) => void;
};

const Bar = ({ children, variant, className, style, defaultActiveKey, onSelect }: BarProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  // const [activeKey, setActiveKey] = useState(defaultActiveKey);

  const handleMouseDown = (e: MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
    e.preventDefault(); // Prevent default link dragging behavior
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2; // Scroll speed
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleSelect = (key: string | number, e: MouseEvent) => {
    if (!isDragging) {
      onSelect(key, e);
      e.stopPropagation(); // Prevent the onClick from firing if dragging
    } else {
      e.preventDefault();
    }
  };

  return (
    <div
      className={`bar-container ${className || ''} ${variant || 'primary'}`}
      style={style}
      ref={scrollRef}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
    >
      <Nav className="bar-nav">
        {React.Children.map(children, (child, index) => {
          if (!React.isValidElement<BarChildProps>(child)) return null;
          // Clone each child and pass the active class if it's the active key
          const childKey = child.props.eventKey || index;
          return React.cloneElement(child, {
            // className: childKey === activeKey ? 'active-pill' : '',
            onClick: (e: MouseEvent) => handleSelect(childKey, e),
            key: childKey,
          });
        })}
      </Nav>
    </div>
  );
};

export default Bar;
