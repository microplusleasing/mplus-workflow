import LoginForm from "@/components/forms/login-form";

export default function Home() {
  return (
    <div className="flex flex-col items-center w-full h-full justify-center space-y-4">
      <LoginForm />
    </div>
  );
}
