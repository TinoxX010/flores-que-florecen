import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from '@/lib/store';

const OWNER_EMAIL = 'codecuboweb@gmail.com';

export const Route = createFileRoute('/auth')({
  head: () => pageHead('Acceso administrativo', 'Acceso privado a la administración de ¡Y que vivan las flores!.'),
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: '/admin', replace: true });
    });
  }, [navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim().toLowerCase();
    const password = String(form.get('password') ?? '');
    if (registering && email !== OWNER_EMAIL) {
      setError('El registro administrativo está reservado al correo autorizado.');
      return;
    }
    setBusy(true);
    try {
      if (registering) {
        const result = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (result.error) throw result.error;
        setMessage('Revisá tu correo y confirmá la cuenta. Después podés ingresar a la administración.');
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        await navigate({ to: '/admin', replace: true });
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No pudimos completar el acceso.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-panel">
      <span className="eyebrow">ESPACIO PRIVADO</span>
      <h1>{registering ? 'Crear acceso' : 'Administración'}</h1>
      <p className="help-text">Solo la cuenta autorizada puede administrar la tienda.</p>
      <form className="form-stack mt-7" onSubmit={submit}>
        <label>Correo electrónico
          <input name="email" type="email" required autoComplete="email" defaultValue={registering ? OWNER_EMAIL : ''} />
        </label>
        <label>Contraseña
          <input name="password" type="password" required minLength={8} autoComplete={registering ? 'new-password' : 'current-password'} />
        </label>
        {error && <p role="alert" className="error-note">{error}</p>}
        {message && <p role="status" className="help-text">{message}</p>}
        <Button disabled={busy} type="submit">{busy ? 'Procesando…' : registering ? 'Crear mi acceso' : 'Ingresar'}</Button>
      </form>
      <Button variant="link" className="mt-4 px-0" onClick={() => { setRegistering(value => !value); setError(''); setMessage(''); }}>
        {registering ? 'Ya tengo una cuenta' : 'Primera vez: crear acceso autorizado'}
      </Button>
    </section>
  );
}
