
# Sistema de Gestión de Estudiantes - ITLA

## Tarea 4: Pruebas Automatizadas con Selenium

### Descripción

Sistema web de gestión de estudiantes que permite iniciar sesión,
registrar, consultar, actualizar y eliminar estudiantes.

El proyecto reutiliza y amplía la aplicación desarrollada en la
actividad anterior, incorporando pruebas automatizadas con Selenium.

### Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- LocalStorage
- Node.js
- Selenium WebDriver
- Mocha
- Mochawesome
- Microsoft Edge

### Instalación y ejecución

1. Instalar las dependencias:

   npm install

2. Iniciar el servidor:

   npm start

3. Abrir la aplicación:

   http://localhost:8080

4. En otra terminal, ejecutar las pruebas:

   npm test

### Credenciales de demostración

- Usuario: admin
- Contraseña: Admin123

La autenticación es local y tiene fines exclusivamente académicos.

### Historias de usuario

| ID | Historia de usuario |
|---|---|
| HU01 | Iniciar sesión |
| HU02 | Registrar estudiante |
| HU03 | Consultar estudiantes |
| HU04 | Actualizar estudiante |
| HU05 | Eliminar estudiante |

Cada historia cuenta con tres escenarios automatizados:

- Camino feliz.
- Prueba negativa.
- Prueba de límites.

### Resultados de las pruebas

- Total de pruebas: 15
- Pruebas aprobadas: 15
- Pruebas fallidas: 0
- Porcentaje de éxito: 100%

### Evidencias

- Reporte HTML: [Ver reporte](mochawesome-report/mochawesome.html)
- Capturas automáticas: [Ver capturas](screenshots/)
- Código de pruebas: [Ver pruebas](test/students.test.js)

### Autor

John Hernández

Instituto Tecnológico de las Américas (ITLA).
Sistema de Gestion de Estudiantes - ITLA
