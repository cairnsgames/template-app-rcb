import React from "react";
import Route from "./route";
import Default from "./default";
import { RouteParams, RouteProps, RouterProps } from "./router.types";

// Function to check if a path matches a specific pattern
function checkIs(path: string, pattern: string) {
  // Remove the hash symbol if present
  let sanitizedPath = path.replace(/^#/, "");

  // Exclude characters after '?' if they exist
  sanitizedPath = sanitizedPath.split("?")[0];

  const regex = new RegExp(`^${pattern.replace(/{.*?}/g, ".*")}$`);
  return regex.test(sanitizedPath);
}

// Function to check if a path starts with a specific pattern
function checkStartsWith(path: string, pattern: string) {
  const sanitizedPath = path.replace(/^#/, "");
  const regex = new RegExp(`^${pattern.replace(/{.*?}/g, ".*")}`);
  return regex.test(sanitizedPath);
}

function extractNamesAndValues(url?: string, template?: string): RouteParams | null {
  if (!url) {
    url = window.location.href;
  }
  if (!template) {
    template = "";
  }
  // Splitting the URL into path and query parts
  const urlParts = url.split("?");
  const path = urlParts[0]; // Path part of the URL
  const queryString = urlParts[1]; // Query part of the URL

  // Splitting path and template into parts
  const pathParts = path.split("/");
  const templateParts = template.split("/");

  if (pathParts.length !== templateParts.length) {
    // console.error("Path and template lengths do not match.", pathParts, templateParts);
    return null;
  }

  const result: RouteParams = {};

  // Extracting path parameters from the template
  for (let i = 0; i < templateParts.length; i++) {
    const templatePart = templateParts[i];
    if (templatePart.startsWith("{") && templatePart.endsWith("}")) {
      const name = templatePart.slice(1, -1);
      const value = pathParts[i];
      result[name] = value;
    }
  }

  // Handling query parameters
  if (queryString) {
    const queryParams = new URLSearchParams(queryString);
    queryParams.forEach((value, key) => {
      result[key] = value;
    });
  }

  return result;
}

// Function to extract the ID from a path
function extractId(path: string, pattern: string) {
  const sanitizedPath = path.replace(/^#/, "");
  const regex = new RegExp(`^${pattern.replace(/{.*?}/g, "(.*?)")}$`);
  const match = sanitizedPath.match(regex);
  return match ? match[1] : null;
}

const Router = (props: RouterProps) => {
  let { path, children, ...restProps } = props;
  const isLoggedIn = props.isLoggedIn || false;
  const routes = React.Children.toArray(children);
  if (!path) {
    path = window.location.hash;
  }

  const findFirstRoute = (routes: React.ReactNode[]) => {
    for (let i = 0; i < routes.length; i++) {
      const route = routes[i];
      if (React.isValidElement<RouteProps>(route) && route.type === Route) {
        const routeProps = route.props;
        const is = "is" in routeProps ? checkIs(path, routeProps.is ?? "") : true;
        const startsWith =
          "startsWith" in routeProps ? checkStartsWith(path, routeProps.startsWith ?? "") : true;
        const ifTrue = "if" in routeProps ? routeProps.if : true;
        const andTrue = "and" in routeProps ? routeProps.and : true;
        const auth = "auth" in routeProps ? isLoggedIn : true;
        if (is && startsWith && ifTrue && andTrue && auth) {
          const pathParams = extractNamesAndValues(path, routeProps.is);
          
          return <Route children={routeProps.children} {...pathParams} {...restProps} />;
        }
      } else {
        return <>{route}</>;
      }
    }
    return null;
  };

  return <>{findFirstRoute(routes)}</>;
};

export { Route, Default, checkIs as is, checkStartsWith as startsWith, extractId, extractNamesAndValues };
export default Router;
