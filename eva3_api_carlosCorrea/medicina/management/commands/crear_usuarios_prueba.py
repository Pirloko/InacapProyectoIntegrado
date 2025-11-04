from django.core.management.base import BaseCommand
from medicina.models import Usuario


class Command(BaseCommand):
    help = 'Crea usuarios de prueba para el sistema Anamnesis PRO+'

    def handle(self, *args, **options):
        usuarios_prueba = [
            {
                'username': 'admin',
                'password': 'admin123',
                'email': 'admin@hospital.cl',
                'rut': '12345678-9',
                'rol': 'ADMIN',
                'first_name': 'Administrador',
                'last_name': 'Sistema',
                'correo_institucional': 'admin@hospital.cl',
                'telefono': '+56912345678',
            },
            {
                'username': 'doctor1',
                'password': 'doctor123',
                'email': 'doctor1@hospital.cl',
                'rut': '98765432-1',
                'rol': 'DOCTOR',
                'first_name': 'Juan',
                'last_name': 'Pérez',
                'correo_institucional': 'doctor1@hospital.cl',
                'telefono': '+56987654321',
            },
            {
                'username': 'tens1',
                'password': 'tens123',
                'email': 'tens1@hospital.cl',
                'rut': '11223344-5',
                'rol': 'TENS',
                'first_name': 'María',
                'last_name': 'González',
                'correo_institucional': 'tens1@hospital.cl',
                'telefono': '+56911223344',
            },
            {
                'username': 'paramedico1',
                'password': 'paramedico123',
                'email': 'paramedico1@hospital.cl',
                'rut': '55667788-9',
                'rol': 'PARAMEDICO',
                'first_name': 'Carlos',
                'last_name': 'Rodríguez',
                'correo_institucional': 'paramedico1@hospital.cl',
                'telefono': '+56955667788',
            },
        ]

        self.stdout.write(self.style.SUCCESS('Creando usuarios de prueba...'))

        for usuario_data in usuarios_prueba:
            username = usuario_data['username']
            password = usuario_data.pop('password')
            
            # Verificar si el usuario ya existe
            if Usuario.objects.filter(username=username).exists():
                self.stdout.write(
                    self.style.WARNING(f'Usuario {username} ya existe, omitiendo...')
                )
                continue
            
            # Crear usuario
            usuario = Usuario(**usuario_data)
            usuario.set_password(password)
            usuario.is_active = True
            usuario.is_staff = True
            usuario.is_superuser = True if usuario_data['rol'] == 'ADMIN' else False
            usuario.save()
            
            self.stdout.write(
                self.style.SUCCESS(f'✓ Usuario {username} creado exitosamente')
            )

        self.stdout.write(self.style.SUCCESS('\n=== Usuarios de prueba creados ==='))
        self.stdout.write(self.style.SUCCESS('Puedes iniciar sesión con cualquiera de estos usuarios:'))
        self.stdout.write(self.style.SUCCESS('  • admin / admin123 (ADMIN)'))
        self.stdout.write(self.style.SUCCESS('  • doctor1 / doctor123 (DOCTOR)'))
        self.stdout.write(self.style.SUCCESS('  • tens1 / tens123 (TENS)'))
        self.stdout.write(self.style.SUCCESS('  • paramedico1 / paramedico123 (PARAMEDICO)'))

