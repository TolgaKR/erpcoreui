import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";

export default function SignIn() {
  return (
    <>
      <PageMeta
        title="Giriş Yap | Klovo ERP Sistemi"
        description="Klovo ERP Sistemi'ne giriş yapın"
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
