import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignUpForm from "../../components/auth/SignUpForm";

export default function SignUp() {
  return (
    <>
      <PageMeta
        title="Kayıt Ol | Klovo ERP Sistemi"
        description="Klovo ERP Sistemi'nde yeni hesap oluşturun"
      />
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </>
  );
}
