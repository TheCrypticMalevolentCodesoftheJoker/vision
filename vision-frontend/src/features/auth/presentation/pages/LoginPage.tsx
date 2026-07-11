import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@shared/components/Input/Input";
import { Button } from "@shared/components/Button/Button";
import { useLogin } from "../hooks/useLogin";
import logo from "@assets/images/logo.webp";
import styles from "./LoginPage.module.scss";

const schema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit((data) => login(data))}
    >
      <div className={styles.header}>
        <img src={logo} alt="Vision Logo" className={styles.logo} />
      </div>

      <div className={styles.fields}>
        <Input
          label="Correo electrónico"
          type="email"
          placeholder="usuario@gmail.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Contraseña"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />
      </div>

      <Button
        type="submit"
        loading={isPending}
        size="lg"
        style={{ width: "100%" }}
      >
        Iniciar sesión
      </Button>
    </form>
  );
}

