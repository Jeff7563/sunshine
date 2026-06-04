interface ProtectedRouteProps {
  children: React.ReactNode;
}

// Temporarily bypass authentication checks so every route is accessible.
const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  return <>{children}</>;
};

export default ProtectedRoute;
