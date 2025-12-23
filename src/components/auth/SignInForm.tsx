import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";
import { useAuth } from '../../context';
import { loginAPI } from "../../services/api";
import { User } from "../../types/auth";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Kullanıcının geldiği sayfa (eğer varsa)
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // API service kullanarak login
      const data = await loginAPI(username, password);

      // Backend'in AuthLoginResponseDto formatına uygun user objesi
      const userData: User = {
        id: data.userId,
        username: data.username,
        userName: '',          // İstersen backend'den genişletebiliriz
        userSurname: '',
        userCode: '',
        userUsername: data.username,
        isActive: true,
        companyId: data.companyId,
        branchId: data.branchId,
        userDepartmentId: '',
        role: data.role,
        authorizedMenuCodes: data.authorizedMenuCodes || [],
      };

      login(data.token, userData);
      navigate(from, { replace: true });
    } catch (error: unknown) {
      console.error('Login error:', error);
      setError((error as Error)?.message || 'Bağlantı hatası. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Error mesajı */}
      {error && (
        <div className="p-4 mb-6 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Kullanıcı Adı */}
        <div>
          <Label>
            Kullanıcı Adı <span className="text-red-500">*</span>
          </Label>
          <Input 
            placeholder="Kullanıcı adınızı girin" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={loading}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
        </div>

        {/* Şifre */}
        <div>
          <Label>
            Şifre <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Şifrenizi girin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute z-30 -translate-y-1/2 right-4 top-1/2 rounded-md p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
              disabled={loading}
            >
              {showPassword ? (
                <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
              ) : (
                <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
              )}
            </button>
          </div>
        </div>

        {/* Beni Hatırla ve Şifremi Unuttum */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Checkbox checked={isChecked} onChange={setIsChecked} />
            <span className="text-sm text-gray-700 dark:text-gray-400">
              Beni hatırla
            </span>
          </div>
          <Link
            to="#"
            className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
          >
            Şifremi unuttum
          </Link>
        </div>

        {/* Giriş Butonu */}
        <Button 
          className="w-full"
          size="sm"
          disabled={loading}
          type="submit"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Giriş yapılıyor...
            </div>
          ) : (
            "Giriş Yap"
          )}
        </Button>
      </form>

      {/* Kayıt Ol */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Hesabınız yok mu?{" "}
          <Link
            to="/signup"
            className="text-brand-500 hover:text-brand-600 dark:text-brand-400 font-medium"
          >
            Kayıt olun
          </Link>
        </p>
      </div>
    </div>
  );
}