import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";

export default function SignIn() {
  return (
    <>
      <PageMeta
        title="Giriş Yap | CoreUI Dashboard"
        description="CoreUI Dashboard sistemine giriş yapın"
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
