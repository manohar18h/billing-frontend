export const getRoutePrefix = () => {
  return window.location.pathname.startsWith("/sales")
    ? "/sales"
    : "/admin";
};