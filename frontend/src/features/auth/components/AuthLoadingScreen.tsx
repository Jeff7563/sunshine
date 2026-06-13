interface AuthLoadingScreenProps {
  message: string;
}

const AuthLoadingScreen = ({ message }: AuthLoadingScreenProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-bold animate-pulse">{message}</p>
      </div>
    </div>
  );
};

export default AuthLoadingScreen;
