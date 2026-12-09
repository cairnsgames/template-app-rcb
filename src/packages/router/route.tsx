import React, { Suspense } from "react";
import { RouteProps } from "./router.types";

const Route = (props: RouteProps) => {
  const { children } = props;
  const childrenWithProps = React.Children.map(children, (child) => {
    // Passing the route's props to each child element
    return React.isValidElement(child) ? React.cloneElement(child, { ...props }) : child;
  });
  return <Suspense>{childrenWithProps}</Suspense>;
};

export default Route;
